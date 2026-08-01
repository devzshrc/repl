import { describe, expect, test } from 'bun:test';
import { join } from 'node:path';

import { resolveProjectPath } from '../src/utils/projectPath.js';

describe('resolveProjectPath', () => {
    const root = join(process.cwd(), 'projects', 'example');

    test('resolves paths inside project root', () => {
        expect(resolveProjectPath(root, 'src/index.js')).toBe(join(root, 'src/index.js'));
    });

    test('rejects traversal outside project root', () => {
        expect(() => resolveProjectPath(root, '../secrets.env')).toThrow(
            'Path must stay inside project workspace.',
        );
    });
});
