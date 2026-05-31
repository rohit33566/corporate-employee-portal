import bcrypt from 'bcryptjs';
import { getDb, initSchema, closeDb } from './db.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, '..', 'database', 'portal.db');

const DEFAULT_PASSWORD = 'password123';
const hash = bcrypt.hashSync(DEFAULT_PASSWORD, 10);

function ensureDb() {
  if (!fs.existsSync(DB_PATH)) {
    initSchema();
  }
}

function seed() {
  ensureDb();
  const db = getDb();

  const count = db.prepare('SELECT COUNT(*) AS c FROM Department').get().c;
  if (count > 0) {
    console.log('Database already seeded. Skipping.');
    closeDb();
    return;
  }

  const roles = [
    ['admin', 'all:read,all:write,users:manage'],
    ['hr', 'employees:read,employees:write,leave:approve,payroll:read,attendance:read'],
    ['manager', 'team:read,projects:read,leave:approve,attendance:read'],
    ['employee', 'self:read,self:write,leave:submit,attendance:view'],
  ];
  const insertRole = db.prepare(
    'INSERT INTO Role (RoleName, Permissions) VALUES (?, ?)'
  );
  roles.forEach(([name, perms]) => insertRole.run(name, perms));

  const roleIds = {};
  db.prepare('SELECT RoleID, RoleName FROM Role').all().forEach((r) => {
    roleIds[r.RoleName] = r.RoleID;
  });

  const departments = [
    [1, 'HR'],
    [2, 'IT'],
    [3, 'Finance'],
    [4, 'Marketing'],
  ];
  db.prepare('INSERT INTO Department (DeptID, DeptName) VALUES (?, ?)').run(
    ...departments[0]
  );
  const insDept = db.prepare('INSERT INTO Department (DeptID, DeptName) VALUES (?, ?)');
  departments.slice(1).forEach((d) => insDept.run(...d));

  const employees = [
    [101, 'Alice Johnson', 'alice@example.com', '1234567890', 1],
    [102, 'Bob Smith', 'bob@example.com', '9876543210', 2],
    [103, 'Charlie Brown', 'charlie@example.com', '5678901234', 3],
    [104, 'David Lee', 'david@example.com', '6789012345', 4],
    [105, 'Eva Martinez', 'eva@example.com', '5551234567', 2],
  ];
  const insEmp = db.prepare(
    'INSERT INTO Employee (EmpID, Name, Email, Phone, DeptID, PasswordHash) VALUES (?, ?, ?, ?, ?, ?)'
  );
  employees.forEach((e) => insEmp.run(...e, hash));

  const users = [
    ['admin', roleIds.admin, null],
    ['alice', roleIds.hr, 101],
    ['bob', roleIds.manager, 102],
    ['charlie', roleIds.employee, 103],
    ['david', roleIds.employee, 104],
    ['eva', roleIds.employee, 105],
  ];
  const insUser = db.prepare(
    'INSERT INTO User (Username, PasswordHash, RoleID, EmpID) VALUES (?, ?, ?, ?)'
  );
  users.forEach(([u, rid, eid]) => insUser.run(u, hash, rid, eid));

  const projects = [
    [201, 'HR Management System', 1, 101, '2026-06-30', 'active'],
    [202, 'Website Redesign', 2, 102, '2026-04-15', 'active'],
    [203, 'Financial Analysis Tool', 3, 103, '2026-08-01', 'planning'],
    [204, 'Ad Campaign', 4, 104, '2026-05-20', 'active'],
  ];
  const insProj = db.prepare(
    'INSERT INTO Project (ProjID, ProjName, DeptID, ManagerID, DueDate, Status) VALUES (?, ?, ?, ?, ?, ?)'
  );
  projects.forEach((p) => insProj.run(...p));

  const announcements = [
    [301, 'Annual meeting scheduled for next month.', 101],
    [302, 'System maintenance this weekend.', 102],
    [303, 'New leave policy effective July 1.', 101],
  ];
  const insAnn = db.prepare(
    'INSERT INTO Announcement (AnnID, AnnText, EmpID) VALUES (?, ?, ?)'
  );
  announcements.forEach((a) => insAnn.run(...a));

  const payrolls = [
    [401, 101, 60000, 5000, 1200],
    [402, 102, 75000, 7000, 1500],
    [403, 103, 50000, 3000, 800],
    [404, 104, 55000, 0, 900],
    [405, 105, 62000, 2000, 1100],
  ];
  const insPay = db.prepare(
    'INSERT INTO Payroll (PayrollID, EmpID, Salary, Bonus, Deductions, NetSalary, PayPeriod) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  payrolls.forEach(([id, emp, sal, bonus, ded]) => {
    insPay.run(id, emp, sal, bonus, ded, sal + bonus - ded, '2026-05');
  });

  const leaves = [
    [501, 101, '2026-04-01', '2026-04-05', 'Annual', 'Approved'],
    [502, 102, '2026-06-10', '2026-06-15', 'Sick', 'Pending'],
    [503, 103, '2026-07-01', '2026-07-03', 'Personal', 'Pending'],
  ];
  const insLeave = db.prepare(
    'INSERT INTO LeaveRequest (LeaveID, EmpID, StartDate, EndDate, LeaveType, Status) VALUES (?, ?, ?, ?, ?, ?)'
  );
  leaves.forEach((l) => insLeave.run(...l));

  const attendance = [
    [601, 101, '2026-05-28', 'Present'],
    [602, 102, '2026-05-28', 'Absent'],
    [603, 103, '2026-05-28', 'Present'],
    [604, 104, '2026-05-28', 'Present'],
    [605, 105, '2026-05-28', 'Present'],
    [606, 101, '2026-05-29', 'Present'],
    [607, 102, '2026-05-29', 'Present'],
  ];
  const insAtt = db.prepare(
    'INSERT INTO Attendance (AttID, EmpID, Date, Status) VALUES (?, ?, ?, ?)'
  );
  attendance.forEach((a) => insAtt.run(...a));

  [[101, 1], [102, 2], [103, 3], [104, 4], [105, 2]].forEach(([e, d]) =>
    db.prepare('INSERT INTO WorksFor (EmpID, DeptID) VALUES (?, ?)').run(e, d)
  );

  [
    [101, 201],
    [102, 202],
    [103, 203],
    [104, 204],
    [105, 202],
    [102, 201],
  ].forEach(([e, p]) =>
    db.prepare('INSERT INTO WorksOn (EmpID, ProjID) VALUES (?, ?)').run(e, p)
  );

  [
    [101, 1],
    [102, 2],
    [103, 3],
    [104, 4],
  ].forEach(([m, d]) =>
    db.prepare('INSERT INTO Manages (ManagerID, DeptID) VALUES (?, ?)').run(m, d)
  );

  // Normalized project data
  db.prepare(
    'INSERT INTO Client (ClientName, ClientEmail, ClientAddress) VALUES (?, ?, ?)'
  ).run('Acme Corp', 'contact@acme.com', '123 Business Park, NY');
  db.prepare(
    'INSERT INTO Client (ClientName, ClientEmail, ClientAddress) VALUES (?, ?, ?)'
  ).run('Globex Inc', 'info@globex.com', '456 Tech Blvd, SF');

  db.prepare(
    `INSERT INTO NorProject (ProjectID, ProjectName, ClientName, StartDate, EndDate)
     VALUES (?, ?, ?, ?, ?)`
  ).run('NP01', 'Cloud Migration', 'Acme Corp', '2026-01-15', '2026-12-31');
  db.prepare(
    `INSERT INTO NorProject (ProjectID, ProjectName, ClientName, StartDate, EndDate)
     VALUES (?, ?, ?, ?, ?)`
  ).run('NP02', 'Mobile App', 'Globex Inc', '2026-03-01', '2026-09-30');

  ['React', 'Node.js', 'AWS'].forEach((t) =>
    db.prepare('INSERT INTO ProjectTechnology (ProjectID, Technology) VALUES (?, ?)').run('NP01', t)
  );
  ['Flutter', 'Firebase'].forEach((t) =>
    db.prepare('INSERT INTO ProjectTechnology (ProjectID, Technology) VALUES (?, ?)').run('NP02', t)
  );

  [
    [102, 'NP01'],
    [105, 'NP01'],
    [104, 'NP02'],
  ].forEach(([e, p]) =>
    db.prepare('INSERT INTO NorWorksOn (EmpID, ProjectID) VALUES (?, ?)').run(e, p)
  );

  db.prepare(
    `INSERT INTO OldProject (ProjectID, ProjectName, ClientName, ClientEmail, ClientAddress,
     TechnologiesUsed, StartDate, EndDate, EmployeesAssigned)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    'OLD1',
    'Legacy Portal',
    'Acme Corp',
    'contact@acme.com',
    '123 Business Park, NY',
    'Java,Spring,MySQL',
    '2025-01-01',
    '2025-12-31',
    '102,105'
  );

  console.log('Seed complete.');
  console.log('Demo logins (password: password123):');
  console.log('  admin, alice (HR), bob (manager), charlie, david, eva (employees)');
  closeDb();
}

seed();
