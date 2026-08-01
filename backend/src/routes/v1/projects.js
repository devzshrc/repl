import express from 'express';
import {
    createProjectEntryController,
    deleteProjectEntryController,
    getFileTreeController,
    readProjectFileController,
    renameProjectEntryController,
    writeProjectFileController,
} from '../../controllers/fileController.js';
import { createProjectController } from '../../controllers/projectController.js';
import {
    getPreviewController,
    runCommandController,
    streamCommandController,
    startPreviewController,
    stopPreviewController,
} from '../../controllers/runtimeController.js';
import {
    deleteProjectController,
    getProjectController,
    listProjectsController,
} from '../../controllers/projectController.js';
import { asyncHandler } from '../../middleware/asyncHandler.js';

const router = express.Router();

router.get('/', asyncHandler(listProjectsController));
router.get('/:projectId/tree', asyncHandler(getFileTreeController));
router.get('/:projectId/files', asyncHandler(readProjectFileController));
router.post('/:projectId/files', asyncHandler(createProjectEntryController));
router.put('/:projectId/files', asyncHandler(writeProjectFileController));
router.patch('/:projectId/files/rename', asyncHandler(renameProjectEntryController));
router.delete('/:projectId/files', asyncHandler(deleteProjectEntryController));
router.post('/:projectId/commands', asyncHandler(runCommandController));
router.post('/:projectId/commands/stream', streamCommandController);
router.get('/:projectId/preview', asyncHandler(getPreviewController));
router.post('/:projectId/preview/start', asyncHandler(startPreviewController));
router.post('/:projectId/preview/stop', asyncHandler(stopPreviewController));
router.get('/:projectId', asyncHandler(getProjectController));
router.post('/', asyncHandler(createProjectController));
router.delete('/:projectId', asyncHandler(deleteProjectController));

export default router;
