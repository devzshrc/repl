import dotenv from 'dotenv';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config();

const BACKEND_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

const parsePositiveInteger = (value, fallback) => {
    const parsed = Number.parseInt(value ?? '', 10);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
};

export const PORT = parsePositiveInteger(process.env.PORT, 3000);
export const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || '*';
export const PROJECTS_ROOT = resolve(BACKEND_ROOT, 'projects');
export const DATABASE_PATH = resolve(BACKEND_ROOT, 'data', 'repl.sqlite');
export const PROJECT_CREATE_TIMEOUT_MS = parsePositiveInteger(
    process.env.PROJECT_CREATE_TIMEOUT_MS,
    120_000,
);
export const MAX_FILE_SIZE_BYTES = parsePositiveInteger(
    process.env.MAX_FILE_SIZE_BYTES,
    2 * 1024 * 1024,
);
export const COMMAND_TIMEOUT_MS = parsePositiveInteger(
    process.env.COMMAND_TIMEOUT_MS,
    30_000,
);
export const COMMAND_OUTPUT_MAX_BYTES = parsePositiveInteger(
    process.env.COMMAND_OUTPUT_MAX_BYTES,
    256 * 1024,
);
