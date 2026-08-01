import { spawn } from 'node:child_process';
import { basename } from 'node:path';

import {
    COMMAND_OUTPUT_MAX_BYTES,
    COMMAND_TIMEOUT_MS,
} from '../config/serverConfig.js';
import { AppError } from '../errors/appError.js';
import { getReadyProjectWorkspace } from './workspaceRuntime.js';

const ALLOWED_COMMANDS = new Set(['bun', 'cat', 'echo', 'git', 'ls', 'node', 'python', 'python3', 'pwd']);

function validateCommand(command, args) {
    if (typeof command !== 'string' || !command.trim() || command.includes('\0')) {
        throw new AppError(400, 'INVALID_COMMAND', 'Command must be a non-empty string.');
    }

    const executable = basename(command.trim());
    if (executable !== command.trim() || !ALLOWED_COMMANDS.has(executable)) {
        throw new AppError(400, 'COMMAND_NOT_ALLOWED', 'Command is not allowed.');
    }

    if (!Array.isArray(args) || args.length > 32 || args.some((arg) => typeof arg !== 'string' || arg.includes('\0') || arg.length > 4096)) {
        throw new AppError(400, 'INVALID_COMMAND_ARGS', 'Command arguments are invalid.');
    }

    return { args, executable };
}

function appendOutput(current, chunk, maxBytes) {
    const remaining = maxBytes - Buffer.byteLength(current, 'utf8');
    if (remaining <= 0) return { output: current, truncated: true };

    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk));
    if (buffer.byteLength <= remaining) {
        const emitted = buffer.toString('utf8');
        return { emitted, output: current + emitted, truncated: false };
    }

    return {
        emitted: buffer.subarray(0, remaining).toString('utf8'),
        output: current + buffer.subarray(0, remaining).toString('utf8'),
        truncated: true,
    };
}

export async function streamProjectCommand(
    projectId,
    { command, args = [], timeoutMs = COMMAND_TIMEOUT_MS },
    onOutput = () => {},
) {
    const project = await getReadyProjectWorkspace(projectId);
    const validated = validateCommand(command, args);
    const timeout = Math.min(Math.max(Number(timeoutMs) || COMMAND_TIMEOUT_MS, 1_000), COMMAND_TIMEOUT_MS);
    const startedAt = Date.now();

    return new Promise((resolve, reject) => {
        let stdout = '';
        let stderr = '';
        let outputTruncated = false;
        let timedOut = false;
        let settled = false;

        const child = spawn(validated.executable, validated.args, {
            cwd: project.rootPath,
            env: { ...process.env, CI: '1', FORCE_COLOR: '0' },
            shell: false,
            windowsHide: true,
        });

        const finish = (result) => {
            if (settled) return;
            settled = true;
            resolve({
                ...result,
                command: validated.executable,
                args: validated.args,
                durationMs: Date.now() - startedAt,
                outputTruncated,
                stderr,
                stdout,
                timedOut,
            });
        };

        const timeoutHandle = setTimeout(() => {
            timedOut = true;
            child.kill('SIGTERM');
            setTimeout(() => {
                if (!settled) child.kill('SIGKILL');
            }, 1_000).unref();
        }, timeout);

        child.stdout?.on('data', (chunk) => {
            const result = appendOutput(stdout, chunk, COMMAND_OUTPUT_MAX_BYTES);
            stdout = result.output;
            outputTruncated ||= result.truncated;
            if (result.emitted) onOutput({ chunk: result.emitted, stream: 'stdout' });
        });

        child.stderr?.on('data', (chunk) => {
            const result = appendOutput(stderr, chunk, COMMAND_OUTPUT_MAX_BYTES);
            stderr = result.output;
            outputTruncated ||= result.truncated;
            if (result.emitted) onOutput({ chunk: result.emitted, stream: 'stderr' });
        });

        child.once('error', (error) => {
            clearTimeout(timeoutHandle);
            if (settled) return;
            settled = true;
            reject(new AppError(500, 'COMMAND_START_FAILED', 'Command could not start.', { cause: error.message }));
        });

        child.once('close', (code, signal) => {
            clearTimeout(timeoutHandle);
            finish({ exitCode: code, signal });
        });
    });
}

export function runProjectCommand(projectId, input) {
    return streamProjectCommand(projectId, input);
}
