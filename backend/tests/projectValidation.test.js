import { describe, expect, test } from 'bun:test';

import { validateCreateProjectInput } from '../src/validation/projectValidation.js';

describe('validateCreateProjectInput', () => {
    test('applies safe defaults', () => {
        expect(validateCreateProjectInput()).toEqual({
            name: 'sandbox',
            template: 'react',
        });
    });

    test('accepts valid project input', () => {
        expect(validateCreateProjectInput({ name: 'hello-world', template: 'react' })).toEqual({
            name: 'hello-world',
            template: 'react',
        });
    });

    test('rejects path-like project names', () => {
        expect(() => validateCreateProjectInput({ name: '../escape' })).toThrow(
            'Project name must use 1-50 letters, numbers, hyphens, or underscores.',
        );
    });

    test('rejects unknown templates', () => {
        expect(() => validateCreateProjectInput({ template: 'nextjs' })).toThrow(
            'Unsupported project template. Use one of: react.',
        );
    });
});
