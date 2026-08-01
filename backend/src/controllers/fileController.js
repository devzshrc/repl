import {
    createProjectEntry,
    deleteProjectEntry,
    getFileTree,
    readProjectFile,
    renameProjectEntry,
    writeProjectFile,
} from '../services/fileService.js';

export async function getFileTreeController(req, res) {
    return res.json(await getFileTree(req.params.projectId));
}

export async function readProjectFileController(req, res) {
    return res.json(await readProjectFile(req.params.projectId, req.query.path));
}

export async function writeProjectFileController(req, res) {
    const { content, path, version } = req.body || {};
    return res.json(await writeProjectFile(req.params.projectId, path, content, version));
}

export async function createProjectEntryController(req, res) {
    const { content, kind, path } = req.body || {};
    return res.status(201).json(await createProjectEntry(req.params.projectId, path, kind, content));
}

export async function renameProjectEntryController(req, res) {
    const { path, newPath } = req.body || {};
    return res.json(await renameProjectEntry(req.params.projectId, path, newPath));
}

export async function deleteProjectEntryController(req, res) {
    return res.json(await deleteProjectEntry(req.params.projectId, req.body?.path));
}
