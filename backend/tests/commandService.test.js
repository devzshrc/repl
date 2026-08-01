import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { randomUUID } from 'node:crypto';
import { mkdir, rm } from 'node:fs/promises';
import { join } from 'node:path';

import { PROJECTS_ROOT } from '../src/config/serverConfig.js';
import { projectRepository } from '../src/repositories/projectRepository.js';
import { runProjectCommand, streamProjectCommand } from '../src/services/commandService.js';

describe('commandService', () => {
    const projectId = `test-${randomUUID()}`;
    const rootPath = join(PROJECTS_ROOT, projectId);

    beforeAll(async () => {
        await mkdir(rootPath, { recursive: true });
        projectRepository.create({
            id: projectId,
            name: 'Command service test project',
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

    test('runs command without shell and uses project workspace cwd', async () => {
        const result = await runProjectCommand(projectId, { command: 'pwd' });

        expect(result.exitCode).toBe(0);
        expect(result.stdout.trim()).toBe(rootPath);
    });

    test('rejects commands outside allowlist', async () => {
        await expect(runProjectCommand(projectId, { command: 'sh', args: ['-c', 'pwd'] }))
            .rejects.toThrow('Command is not allowed.');
    });

    test('streams command output before completion', async () => {
        const output = [];
        const result = await streamProjectCommand(
            projectId,
            { args: ['streamed-output'], command: 'echo' },
            (event) => output.push(event),
        );

        expect(result.exitCode).toBe(0);
        expect(output).toContainEqual({ chunk: 'streamed-output\n', stream: 'stdout' });
    });
});
