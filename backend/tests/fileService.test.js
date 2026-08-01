import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { randomUUID } from 'node:crypto';
import { mkdir, rm } from 'node:fs/promises';
import { join } from 'node:path';

import { PROJECTS_ROOT } from '../src/config/serverConfig.js';
import { projectRepository } from '../src/repositories/projectRepository.js';
import {
    createProjectEntry,
    deleteProjectEntry,
    getFileTree,
    readProjectFile,
    renameProjectEntry,
    writeProjectFile,
} from '../src/services/fileService.js';

describe('fileService', () => {
    const projectId = `test-${randomUUID()}`;
    const rootPath = join(PROJECTS_ROOT, projectId);

    beforeAll(async () => {
        await mkdir(rootPath, { recursive: true });
        projectRepository.create({
            id: projectId,
            name: 'File service test project',
            rootPath,
            status: 'ready',
            template: 'node',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        });
    });

    afterAll(async () => {
        projectRepository.remove(projectId);
        await rm(rootPath, { force: true, recursive: true });
    });

    test('creates, lists, reads, updates, renames, and deletes workspace entries', async () => {
        await createProjectEntry(projectId, 'src', 'directory');
        await createProjectEntry(projectId, 'src/index.js', 'file', 'console.log("hello");\n');

        const tree = await getFileTree(projectId);
        expect(tree.tree[0]).toMatchObject({ kind: 'directory', name: 'src' });

        const initial = await readProjectFile(projectId, 'src/index.js');
        expect(initial.content).toContain('hello');

        const updated = await writeProjectFile(
            projectId,
            'src/index.js',
            'console.log("updated");\n',
            initial.version,
        );
        expect(updated.content).toContain('updated');

        await expect(
            writeProjectFile(projectId, 'src/index.js', 'stale', initial.version),
        ).rejects.toThrow('File changed since last read.');

        await renameProjectEntry(projectId, 'src/index.js', 'src/main.js');
        expect((await readProjectFile(projectId, 'src/main.js')).content).toContain('updated');

        await deleteProjectEntry(projectId, 'src/main.js');
        await expect(readProjectFile(projectId, 'src/main.js')).rejects.toThrow('File or directory not found.');
    });

    test('rejects traversal paths', async () => {
        await expect(readProjectFile(projectId, '../outside.txt')).rejects.toThrow('File path is invalid.');
    });
});
