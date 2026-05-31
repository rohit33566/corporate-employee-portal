import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { initSchema, getDb, closeDb } from '../src/db.js';
import {
  getManagedDeptIds,
  assertCanAccessEmployee,
} from '../src/middleware/scope.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEST_DB = path.join(__dirname, '..', 'database', 'test-portal.db');

describe('Manager scope (Manages table)', () => {
  before(() => {
    if (fs.existsSync(TEST_DB)) fs.unlinkSync(TEST_DB);
    process.env.PORTAL_DB_PATH = TEST_DB;
    initSchema();
    const db = getDb();
    db.exec(`
      INSERT INTO Department (DeptID, DeptName) VALUES (1,'HR'),(2,'IT');
      INSERT INTO Employee (EmpID, Name, Email, DeptID) VALUES (101,'Alice','a@x.com',1),(102,'Bob','b@x.com',2);
      INSERT INTO Manages (ManagerID, DeptID) VALUES (102, 2);
    `);
  });

  after(() => {
    closeDb();
    if (fs.existsSync(TEST_DB)) fs.unlinkSync(TEST_DB);
    delete process.env.PORTAL_DB_PATH;
  });

  it('returns department IDs for a manager', () => {
    assert.deepEqual(getManagedDeptIds(102), [2]);
    assert.deepEqual(getManagedDeptIds(101), []);
  });

  it('manager can access employees in managed dept only', () => {
    const manager = { role: 'manager', empId: 102 };
    assert.equal(assertCanAccessEmployee(manager, 102), true);
    assert.equal(assertCanAccessEmployee(manager, 101), false);
  });

  it('hr can access any employee', () => {
    const hr = { role: 'hr', empId: null };
    assert.equal(assertCanAccessEmployee(hr, 101), true);
    assert.equal(assertCanAccessEmployee(hr, 102), true);
  });
});
