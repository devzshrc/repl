import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { Database } from 'bun:sqlite';

import { DATABASE_PATH } from '../config/serverConfig.js';

mkdirSync(dirname(DATABASE_PATH), { recursive: true });

const database = new Database(DATABASE_PATH);

database.run(`
    CREATE TABLE IF NOT EXISTS projects (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        template TEXT NOT NULL,
        status TEXT NOT NULL,
        root_path TEXT NOT NULL,
        error_message TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
    )
`);

const projectColumns = `
    id,
    name,
    template,
    status,
    root_path AS rootPath,
    error_message AS errorMessage,
    created_at AS createdAt,
    updated_at AS updatedAt
`;

export const projectRepository = {
    create(project) {
        database.query(`
            INSERT INTO projects (
                id, name, template, status, root_path, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(
            project.id,
            project.name,
            project.template,
            project.status,
            project.rootPath,
            project.createdAt,
            project.updatedAt,
        );

        return this.findById(project.id);
    },

    update(id, changes) {
        database.query(`
            UPDATE projects
            SET status = ?, error_message = ?, updated_at = ?
            WHERE id = ?
        `).run(
            changes.status,
            changes.errorMessage ?? null,
            changes.updatedAt,
            id,
        );

        return this.findById(id);
    },

    remove(id) {
        database.query('DELETE FROM projects WHERE id = ?').run(id);
    },

    findById(id) {
        return database.query(`
            SELECT ${projectColumns}
            FROM projects
            WHERE id = ?
        `).get(id);
    },

    list() {
        return database.query(`
            SELECT ${projectColumns}
            FROM projects
            ORDER BY created_at DESC
        `).all();
    },

    health() {
        return database.query('SELECT 1 AS ok').get()?.ok === 1;
    },
};
