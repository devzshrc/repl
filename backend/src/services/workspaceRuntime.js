import { lstat } from 'node:fs/promises';

import { AppError } from '../errors/appError.js';
import { projectRepository } from '../repositories/projectRepository.js';

export async function getReadyProjectWorkspace(projectId) {
    const project = projectRepository.findById(projectId);

    if (!project) {
        throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found.');
    }

    if (project.status !== 'ready') {
        throw new AppError(409, 'PROJECT_NOT_READY', 'Project workspace is not ready.');
    }

    try {
        const stats = await lstat(project.rootPath);
        if (!stats.isDirectory()) throw new Error('Workspace root is not a directory.');
    } catch (error) {
        if (error instanceof AppError) throw error;
        throw new AppError(404, 'WORKSPACE_NOT_FOUND', 'Project workspace directory not found.');
    }

    return project;
}
