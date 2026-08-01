import { AppError } from '../errors/appError.js';
import {
    createProject,
    deleteProject,
    getProject,
    listProjects,
} from '../services/projectService.js';
import { validateCreateProjectInput } from '../validation/projectValidation.js';

export async function createProjectController(req, res) {
    const input = validateCreateProjectInput(req.body);
    const project = await createProject(input);

    return res.status(201).json({
        message: `Project created with id ${project.id}`,
        data: project.id,
        project,
    });
}

export function listProjectsController(req, res) {
    return res.json({ projects: listProjects() });
}

export function getProjectController(req, res) {
    const project = getProject(req.params.projectId);

    if (!project) {
        throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found.');
    }

    return res.json({ project });
}

export async function deleteProjectController(req, res) {
    const project = await deleteProject(req.params.projectId);

    return res.json({
        message: `Project ${project.id} deleted.`,
        project,
    });
}
