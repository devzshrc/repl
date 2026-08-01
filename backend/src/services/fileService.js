import { createHash, randomUUID } from 'node:crypto';
import {
    lstat,
    mkdir,
    readdir,
    readFile,
    rename,
    rm,
    writeFile,
} from 'node:fs/promises';
import { basename, dirname, join, relative, sep } from 'node:path';

import { MAX_FILE_SIZE_BYTES } from '../config/serverConfig.js';
import { AppError } from '../errors/appError.js';
import { projectRepository } from '../repositories/projectRepository.js';
import { resolveProjectPath } from '../utils/projectPath.js';

const IGNORED_NAMES = new Set(['.git', 'node_modules', 'dist', 'build', '.next']);

function getProjectOrThrow(projectId) {
    const project = projectRepository.findById(projectId);

    if (!project) {
        throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found.');
    }

    if (project.status !== 'ready') {
        throw new AppError(409, 'PROJECT_NOT_READY', 'Project workspace is not ready.');
    }

    return project;
}

function normalizePath(filePath, { allowRoot = false } = {}) {
    if (typeof filePath !== 'string') {
        throw new AppError(400, 'INVALID_FILE_PATH', 'File path must be a string.');
    }

    const normalized = filePath.trim().replaceAll('\\', '/');

    if (normalized.includes('\0') || normalized.startsWith('/') || normalized.includes(':')) {
        throw new AppError(400, 'INVALID_FILE_PATH', 'File path is invalid.');
    }

    if (!normalized && allowRoot) return '';
    if (!normalized || normalized.split('/').some((part) => !part || part === '.' || part === '..')) {
        throw new AppError(400, 'INVALID_FILE_PATH', 'File path is invalid.');
    }

    if (normalized.split('/').some((part) => IGNORED_NAMES.has(part))) {
        throw new AppError(400, 'PROTECTED_FILE_PATH', 'Path targets a protected workspace directory.');
    }

    return normalized;
}

async function assertNoSymlink(root, target) {
    const targetRelativePath = relative(root, target);
    const parts = targetRelativePath ? targetRelativePath.split(sep) : [];
    let current = root;

    for (const part of parts) {
        current = join(current, part);
        try {
            const entry = await lstat(current);
            if (entry.isSymbolicLink()) {
                throw new AppError(400, 'SYMLINK_NOT_ALLOWED', 'Symbolic links are not allowed.');
            }
        } catch (error) {
            if (error?.code === 'ENOENT') return;
            throw error;
        }
    }
}

function resolveFilePath(project, filePath, options) {
    const normalized = normalizePath(filePath, options);
    const absolutePath = resolveProjectPath(project.rootPath, normalized);
    return { absolutePath, normalized };
}

async function getEntry(project, filePath) {
    const { absolutePath, normalized } = resolveFilePath(project, filePath);
    await assertNoSymlink(project.rootPath, absolutePath);

    try {
        const stats = await lstat(absolutePath);
        return { absolutePath, normalized, stats };
    } catch (error) {
        if (error?.code === 'ENOENT') {
            throw new AppError(404, 'FILE_NOT_FOUND', 'File or directory not found.');
        }
        throw error;
    }
}

function versionFor(content) {
    return createHash('sha256').update(content).digest('hex');
}

async function readDirectory(directory, parentPath = '') {
    const entries = await readdir(directory, { withFileTypes: true });
    const tree = [];

    for (const entry of entries) {
        if (IGNORED_NAMES.has(entry.name) || entry.isSymbolicLink()) continue;

        const path = parentPath ? `${parentPath}/${entry.name}` : entry.name;
        const absolutePath = join(directory, entry.name);

        if (entry.isDirectory()) {
            tree.push({
                kind: 'directory',
                name: entry.name,
                path,
                children: await readDirectory(absolutePath, path),
            });
        } else if (entry.isFile()) {
            const stats = await lstat(absolutePath);
            tree.push({ kind: 'file', name: entry.name, path, size: stats.size });
        }
    }

    return tree.sort((left, right) => {
        if (left.kind !== right.kind) return left.kind === 'directory' ? -1 : 1;
        return left.name.localeCompare(right.name);
    });
}

export async function getFileTree(projectId) {
    const project = getProjectOrThrow(projectId);

    try {
        return { projectId, tree: await readDirectory(project.rootPath) };
    } catch (error) {
        if (error?.code === 'ENOENT') {
            throw new AppError(404, 'WORKSPACE_NOT_FOUND', 'Project workspace directory not found.');
        }
        throw error;
    }
}

export async function readProjectFile(projectId, filePath) {
    const project = getProjectOrThrow(projectId);
    const entry = await getEntry(project, filePath);

    if (!entry.stats.isFile()) {
        throw new AppError(400, 'NOT_A_FILE', 'Path does not point to a file.');
    }

    if (entry.stats.size > MAX_FILE_SIZE_BYTES) {
        throw new AppError(413, 'FILE_TOO_LARGE', 'File exceeds maximum readable size.');
    }

    const content = await readFile(entry.absolutePath, 'utf8');

    if (content.includes('\0')) {
        throw new AppError(415, 'BINARY_FILE', 'Binary files are not supported in editor.');
    }

    return {
        content,
        path: entry.normalized,
        size: entry.stats.size,
        version: versionFor(content),
    };
}

export async function writeProjectFile(projectId, filePath, content, expectedVersion) {
    const project = getProjectOrThrow(projectId);
    const { absolutePath, normalized } = resolveFilePath(project, filePath);

    if (typeof content !== 'string') {
        throw new AppError(400, 'INVALID_FILE_CONTENT', 'File content must be a string.');
    }

    const contentSize = Buffer.byteLength(content, 'utf8');
    if (contentSize > MAX_FILE_SIZE_BYTES) {
        throw new AppError(413, 'FILE_TOO_LARGE', 'File exceeds maximum writable size.');
    }

    await assertNoSymlink(project.rootPath, absolutePath);

    let currentVersion = null;
    try {
        const currentContent = await readFile(absolutePath, 'utf8');
        currentVersion = versionFor(currentContent);
    } catch (error) {
        if (error?.code !== 'ENOENT') throw error;
    }

    if (expectedVersion !== undefined && expectedVersion !== currentVersion) {
        throw new AppError(409, 'FILE_VERSION_CONFLICT', 'File changed since last read.', { currentVersion });
    }

    await mkdir(dirname(absolutePath), { recursive: true });
    const temporaryPath = join(dirname(absolutePath), `.${basename(absolutePath)}.${randomUUID()}.tmp`);
    await writeFile(temporaryPath, content, { encoding: 'utf8', flag: 'wx' });
    await rename(temporaryPath, absolutePath);

    return { content, path: normalized, size: contentSize, version: versionFor(content) };
}

export async function createProjectEntry(projectId, filePath, kind, content = '') {
    const project = getProjectOrThrow(projectId);
    const { absolutePath, normalized } = resolveFilePath(project, filePath);

    if (kind !== 'file' && kind !== 'directory') {
        throw new AppError(400, 'INVALID_ENTRY_KIND', 'Entry kind must be file or directory.');
    }

    await assertNoSymlink(project.rootPath, absolutePath);

    try {
        await lstat(absolutePath);
        throw new AppError(409, 'FILE_ALREADY_EXISTS', 'File or directory already exists.');
    } catch (error) {
        if (error?.code !== 'ENOENT') throw error;
    }

    if (kind === 'directory') {
        await mkdir(absolutePath);
        return { kind, path: normalized };
    }

    await writeProjectFile(projectId, normalized, content);
    return { kind, path: normalized };
}

export async function renameProjectEntry(projectId, filePath, nextPath) {
    const project = getProjectOrThrow(projectId);
    const source = await getEntry(project, filePath);
    const destination = resolveFilePath(project, nextPath);

    if (source.stats.isDirectory() && (destination.absolutePath === source.absolutePath || destination.absolutePath.startsWith(`${source.absolutePath}${sep}`))) {
        throw new AppError(400, 'INVALID_RENAME_TARGET', 'Directory cannot be moved inside itself.');
    }

    await assertNoSymlink(project.rootPath, destination.absolutePath);

    try {
        await lstat(destination.absolutePath);
        throw new AppError(409, 'FILE_ALREADY_EXISTS', 'Target path already exists.');
    } catch (error) {
        if (error?.code !== 'ENOENT') throw error;
    }

    await mkdir(dirname(destination.absolutePath), { recursive: true });
    await rename(source.absolutePath, destination.absolutePath);

    return { from: source.normalized, to: destination.normalized };
}

export async function deleteProjectEntry(projectId, filePath) {
    const project = getProjectOrThrow(projectId);
    const entry = await getEntry(project, filePath);

    await rm(entry.absolutePath, { recursive: entry.stats.isDirectory() });
    return { path: entry.normalized };
}
