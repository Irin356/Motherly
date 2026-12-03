import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type Database from 'better-sqlite3';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function resolveMigrationsDir(): string | null {
  const localDir = path.resolve(__dirname, 'migrations');
  if (fs.existsSync(localDir)) return localDir;
  const srcFallbackDir = path.resolve(__dirname, '../../src/db/migrations');
  if (fs.existsSync(srcFallbackDir)) return srcFallbackDir;
  return null;
}

export function runMigrations(sqlite: Database.Database): void {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS _motherly_migrations (
      name TEXT PRIMARY KEY NOT NULL,
      applied_at TEXT NOT NULL
    );
  `);

  const migrationsDir = resolveMigrationsDir();
  if (!migrationsDir) {
    throw new Error('Could not locate SQLite migrations directory.');
  }

  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  const checkStmt = sqlite.prepare(
    'SELECT 1 FROM _motherly_migrations WHERE name = ?'
  );
  const insertStmt = sqlite.prepare(
    'INSERT INTO _motherly_migrations (name, applied_at) VALUES (?, ?)'
  );

  for (const file of files) {
    const alreadyApplied = checkStmt.get(file);
    if (alreadyApplied) continue;

    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf-8');
    const applyMigration = sqlite.transaction(() => {
      sqlite.exec(sql);
      insertStmt.run(file, new Date().toISOString());
    });
    applyMigration();
  }
}
