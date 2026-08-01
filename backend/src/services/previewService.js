import { spawn } from 'node:child_process';
import { createServer } from 'node:net';

import { getReadyProjectWorkspace } from './workspaceRuntime.js';

const previewProcesses = new Map();
const previewSnapshots = new Map();
const MAX_PREVIEW_OUTPUT_BYTES = 16 * 1024;

function appendOutput(current, chunk) {
    const next = `${current}${chunk}`;
    return next.slice(-MAX_PREVIEW_OUTPUT_BYTES);
}

async function findAvailablePort() {
    return new Promise((resolve, reject) => {
        const server = createServer();
        server.once('error', reject);
        server.listen(0, '127.0.0.1', () => {
            const address = server.address();
            const port = typeof address === 'object' && address ? address.port : null;
            server.close((error) => error ? reject(error) : resolve(port));
        });
    });
}

function currentPreview(projectId) {
    const preview = previewProcesses.get(projectId);
    if (!preview || preview.child.exitCode !== null || preview.child.killed) {
        if (preview) {
            previewProcesses.delete(projectId);
            previewSnapshots.set(projectId, { ...serializePreview(preview), status: 'stopped' });
        }
        return null;
    }
    return preview;
}

export async function startProjectPreview(projectId) {
    const project = await getReadyProjectWorkspace(projectId);
    const existing = currentPreview(projectId);
    if (existing) return serializePreview(existing);

    const port = await findAvailablePort();
    const child = spawn('bun', ['run', 'dev', '--', '--host', '0.0.0.0', '--port', String(port)], {
        cwd: project.rootPath,
        env: { ...process.env, BROWSER: 'none', CI: '1', FORCE_COLOR: '0' },
        shell: false,
        windowsHide: true,
    });
    const preview = { child, output: '', port, projectId, startedAt: Date.now(), status: 'running' };
    previewProcesses.set(projectId, preview);

    child.stdout?.on('data', (chunk) => { preview.output = appendOutput(preview.output, chunk.toString()); });
    child.stderr?.on('data', (chunk) => { preview.output = appendOutput(preview.output, chunk.toString()); });
    child.once('error', (error) => { preview.output = appendOutput(preview.output, error.message); });
    child.once('close', () => {
        if (previewProcesses.get(projectId)?.child === child) {
            previewProcesses.delete(projectId);
            previewSnapshots.set(projectId, { ...serializePreview(preview), status: 'stopped' });
        }
    });

    return serializePreview(preview);
}

export async function stopProjectPreview(projectId) {
    const preview = currentPreview(projectId);
    if (!preview) return getProjectPreview(projectId);
    preview.child.kill('SIGTERM');
    const snapshot = { ...serializePreview(preview), status: 'stopped' };
    previewSnapshots.set(projectId, snapshot);
    return snapshot;
}

export function getProjectPreview(projectId) {
    const preview = currentPreview(projectId);
    return preview ? serializePreview(preview) : previewSnapshots.get(projectId) ?? { projectId, status: 'stopped' };
}

export function clearProjectPreview(projectId) {
    const preview = currentPreview(projectId);
    if (preview) preview.child.kill('SIGTERM');
    previewProcesses.delete(projectId);
    previewSnapshots.delete(projectId);
}

function serializePreview(preview) {
    return {
        projectId: preview.projectId,
        port: preview.port,
        status: preview.status,
        output: preview.output,
        startedAt: new Date(preview.startedAt).toISOString(),
    };
}
