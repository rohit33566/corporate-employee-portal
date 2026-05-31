import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { initSchema, closeDb } from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, '..', 'database', 'portal.db');

if (fs.existsSync(DB_PATH)) {
  fs.unlinkSync(DB_PATH);
  console.log('Removed existing database.');
}

initSchema();
console.log('Database schema created at', DB_PATH);
closeDb();
