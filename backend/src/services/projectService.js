import { mkdir, rm } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import uuid4 from 'uuid4';

import {
    PROJECT_CREATE_TIMEOUT_MS,
    PROJECTS_ROOT,
} from '../config/serverConfig.js';
import { AppError } from '../errors/appError.js';
import { projectRepository } from '../repositories/projectRepository.js';
import { resolveProjectPath } from '../utils/projectPath.js';
import { clearProjectPreview, stopProjectPreview } from './previewService.js';

const TEMPLATE_COMMANDS = {
    react: {
        command: 'bun',
        args: ['create', 'vite@latest', 'sandbox', '--', '--template', 'react'],
    },
};

function now() {
    return new Date().toISOString();
}

function getLastOutputLine(output) {
    return output.trim().split('\n').filter(Boolean).at(-1) || 'No process output.';
}

function runScaffold({ cwd, template }) {
    const templateCommand = TEMPLATE_COMMANDS[template];

    return new Promise((resolve, reject) => {
        const child = spawn(templateCommand.command, templateCommand.args, {
            cwd,
            env: process.env,
            stdio: ['ignore', 'pipe', 'pipe'],
        });
        const stdout = [];
        const stderr = [];
        let timedOut = false;

        child.stdout?.on('data', (chunk) => stdout.push(chunk.toString()));
        child.stderr?.on('data', (chunk) => stderr.push(chunk.toString()));

        const timeout = setTimeout(() => {
            timedOut = true;
            child.kill('SIGTERM');
        }, PROJECT_CREATE_TIMEOUT_MS);

        child.once('error', (error) => {
            clearTimeout(timeout);
            reject(error);
        });

        child.once('close', (code, signal) => {
            clearTimeout(timeout);

            if (timedOut) {
                reject(new AppError(
                    504,
                    'PROJECT_CREATE_TIMEOUT',
                    'Project scaffolding timed out.',
                    { code, signal },
                ));
                return;
            }

            if (code !== 0) {
                reject(new AppError(
                    502,
                    'PROJECT_SCAFFOLD_FAILED',
                    'Project scaffolding failed.',
                    { code, signal, output: getLastOutputLine(stderr.join('') || stdout.join('')) },
                ));
                return;
            }

            resolve({ stdout: stdout.join(''), stderr: stderr.join('') });
        });
    });
}

export async function createProject({ name, template }) {
    const id = uuid4();
    const projectRoot = resolveProjectPath(PROJECTS_ROOT, id);
    const workspaceRoot = resolveProjectPath(projectRoot, 'sandbox');
    const timestamp = now();

    await mkdir(projectRoot, { recursive: true });

    projectRepository.create({
        id,
        name,
        template,
        status: 'creating',
        rootPath: workspaceRoot,
        createdAt: timestamp,
        updatedAt: timestamp,
    });

    try {
        await runScaffold({ cwd: projectRoot, template });
        return projectRepository.update(id, {
            status: 'ready',
            updatedAt: now(),
        });
    } catch (error) {
        const normalizedError = error instanceof AppError
            ? error
            : new AppError(
                502,
                'PROJECT_SCAFFOLD_FAILED',
                'Project scaffolding failed.',
                { cause: error instanceof Error ? error.message : 'Unknown process error.' },
            );

        projectRepository.update(id, {
            status: 'failed',
            errorMessage: normalizedError.message,
            updatedAt: now(),
        });
        throw normalizedError;
    }
}

export function getProject(id) {
    return projectRepository.findById(id);
}

export function listProjects() {
    return projectRepository.list();
}

export async function deleteProject(id) {
    const project = getProject(id);

    if (!project) {
        throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found.');
    }

    await stopProjectPreview(id);
    clearProjectPreview(id);
    const projectRoot = resolveProjectPath(PROJECTS_ROOT, id);
    await rm(projectRoot, { recursive: true, force: true });
    projectRepository.remove(id);

    return project;
}
