import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { drizzle, type BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import { runMigrations } from './migrate.js';
import * as schema from './schema.js';

export interface DatabaseContext {
  sqlite: Database.Database;
  db: BetterSQLite3Database<typeof schema>;
}

export function createDatabase(databasePath: string): DatabaseContext {
  if (databasePath !== ':memory:') {
    const resolvedDir = path.dirname(path.resolve(databasePath));
    fs.mkdirSync(resolvedDir, { recursive: true });
  }

  const sqlite = new Database(databasePath);
  if (databasePath !== ':memory:') {
    sqlite.pragma('journal_mode = WAL');
  }
  sqlite.pragma('foreign_keys = ON');

  runMigrations(sqlite);

  const db = drizzle(sqlite, { schema });
  return { sqlite, db };
}
