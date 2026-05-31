import { Router } from 'express';
import { getDb } from '../db.js';
import { authRequired, requireRole } from '../middleware/auth.js';
import { assertCanAccessEmployee, isManagerScoped, managedEmployeeFilter } from '../middleware/scope.js';

const router = Router();

router.get('/', authRequired, (req, res) => {
  const db = getDb();
  const { role, empId } = req.user;

  if (role === 'employee') {
    const rows = db
      .prepare(
        `SELECT l.*, e.Name FROM LeaveRequest l
         JOIN Employee e ON l.EmpID = e.EmpID WHERE l.EmpID = ? ORDER BY l.LeaveID DESC`
      )
      .all(empId);
    return res.json(rows);
  }

  if (isManagerScoped(req.user)) {
    const { sql, params } = managedEmployeeFilter(req.user.empId);
    const rows = db
      .prepare(
        `SELECT l.*, e.Name, e.Email FROM LeaveRequest l
         JOIN Employee e ON l.EmpID = e.EmpID
         WHERE ${sql} ORDER BY l.LeaveID DESC`
      )
      .all(...params);
    return res.json(rows);
  }

  const rows = db
    .prepare(
      `SELECT l.*, e.Name, e.Email FROM LeaveRequest l
       JOIN Employee e ON l.EmpID = e.EmpID ORDER BY l.LeaveID DESC`
    )
    .all();
  res.json(rows);
});

router.post('/', authRequired, (req, res) => {
  const { startDate, endDate, leaveType } = req.body;
  const empId = req.user.empId;
  if (!empId) return res.status(400).json({ error: 'Employee account required' });
  if (!startDate || !endDate) {
    return res.status(400).json({ error: 'Start and end dates required' });
  }

  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO LeaveRequest (EmpID, StartDate, EndDate, LeaveType, Status)
       VALUES (?, ?, ?, ?, 'Pending')`
    )
    .run(empId, startDate, endDate, leaveType || 'Annual');

  const row = db.prepare('SELECT * FROM LeaveRequest WHERE LeaveID = ?').get(result.lastInsertRowid);
  res.status(201).json(row);
});

router.patch('/:leaveId/status', authRequired, requireRole('admin', 'hr', 'manager'), (req, res) => {
  const { status } = req.body;
  if (!['Approved', 'Rejected', 'Pending'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  const db = getDb();
  const leaveId = Number(req.params.leaveId);
  const existing = db
    .prepare('SELECT EmpID FROM LeaveRequest WHERE LeaveID = ?')
    .get(leaveId);
  if (!existing) return res.status(404).json({ error: 'Leave request not found' });
  if (req.user.role === 'manager' && !assertCanAccessEmployee(req.user, existing.EmpID)) {
    return res.status(403).json({ error: 'Cannot approve leave outside your department' });
  }

  db.prepare('UPDATE LeaveRequest SET Status = ? WHERE LeaveID = ?').run(
    status,
    leaveId
  );
  const row = db
    .prepare(
      `SELECT l.*, e.Name FROM LeaveRequest l
       JOIN Employee e ON l.EmpID = e.EmpID WHERE l.LeaveID = ?`
    )
    .get(leaveId);
  res.json(row);
});

export default router;
