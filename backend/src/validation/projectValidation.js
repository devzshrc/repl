import { AppError } from '../errors/appError.js';

const PROJECT_NAME_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,49}$/;
const PROJECT_TEMPLATES = new Set(['react']);

export function validateCreateProjectInput(body = {}) {
    const name = body.name || 'sandbox';
    const template = body.template || 'react';

    if (typeof name !== 'string' || !PROJECT_NAME_PATTERN.test(name)) {
        throw new AppError(
            400,
            'INVALID_PROJECT_NAME',
            'Project name must use 1-50 letters, numbers, hyphens, or underscores.',
        );
    }

    if (typeof template !== 'string' || !PROJECT_TEMPLATES.has(template)) {
        throw new AppError(
            400,
            'INVALID_PROJECT_TEMPLATE',
            `Unsupported project template. Use one of: ${[...PROJECT_TEMPLATES].join(', ')}.`,
        );
    }

    return { name, template };
}
