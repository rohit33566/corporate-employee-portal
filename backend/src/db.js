import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCHEMA_PATH = path.join(__dirname, '..', 'database', 'schema.sql');

function getDbPath() {
  return (
    process.env.PORTAL_DB_PATH || path.join(__dirname, '..', 'database', 'portal.db')
  );
}

let db;
let dbPath;

export function getDb() {
  const path = getDbPath();
  if (!db || dbPath !== path) {
    if (db) db.close();
    dbPath = path;
    db = new Database(path);
    db.pragma('foreign_keys = ON');
  }
  return db;
}

export function initSchema() {
  const database = getDb();
  const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
  database.exec(schema);
  return database;
}

export function closeDb() {
  if (db) {
    db.close();
    db = null;
  }
}
