import { runProjectCommand, streamProjectCommand } from '../services/commandService.js';
import {
    getProjectPreview,
    startProjectPreview,
    stopProjectPreview,
} from '../services/previewService.js';

export async function runCommandController(req, res) {
    const { args, command, timeoutMs } = req.body || {};
    return res.json(await runProjectCommand(req.params.projectId, { args, command, timeoutMs }));
}

export async function streamCommandController(req, res) {
    const { args, command, timeoutMs } = req.body || {};
    res.status(200);
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Content-Type', 'text/event-stream');
    res.flushHeaders?.();

    const send = (event, data) => {
        res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    };

    try {
        const result = await streamProjectCommand(
            req.params.projectId,
            { args, command, timeoutMs },
            (output) => send('output', output),
        );
        send('complete', result);
    } catch (error) {
        send('error', { code: error.code ?? 'COMMAND_FAILED', message: error.message ?? 'Command failed.' });
    } finally {
        res.end();
    }
}

export async function startPreviewController(req, res) {
    return res.json(withPreviewUrl(await startProjectPreview(req.params.projectId), req));
}

export async function stopPreviewController(req, res) {
    return res.json(await stopProjectPreview(req.params.projectId));
}

export function getPreviewController(req, res) {
    return res.json(withPreviewUrl(getProjectPreview(req.params.projectId), req));
}

function withPreviewUrl(preview, req) {
    if (!preview.port) return preview;

    const protocol = req.headers['x-forwarded-proto'] || req.protocol;
    const host = req.headers.host?.split(':')[0] || 'localhost';
    return { ...preview, url: `${protocol}://${host}:${preview.port}` };
}
