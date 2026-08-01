import { resolve, sep } from 'node:path';

import { AppError } from '../errors/appError.js';

export function resolveProjectPath(projectRoot, relativePath = '') {
    const root = resolve(projectRoot);
    const candidate = resolve(root, relativePath);

    if (candidate !== root && !candidate.startsWith(`${root}${sep}`)) {
        throw new AppError(400, 'INVALID_PROJECT_PATH', 'Path must stay inside project workspace.');
    }

    return candidate;
}
