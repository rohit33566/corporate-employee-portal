import { Router } from 'express';
import { getDb } from '../db.js';
import { authRequired, requireRole } from '../middleware/auth.js';
import { assertCanAccessEmployee, isManagerScoped, managedEmployeeFilter } from '../middleware/scope.js';

const router = Router();

function scopedAttendanceQuery(user) {
  if (isManagerScoped(user)) {
    const { sql, params } = managedEmployeeFilter(user.empId);
    return {
      sql: `SELECT a.*, e.Name, e.Email FROM Attendance a
            JOIN Employee e ON a.EmpID = e.EmpID
            WHERE ${sql} ORDER BY a.Date DESC, a.AttID`,
      params,
    };
  }
  return {
    sql: `SELECT a.*, e.Name, e.Email FROM Attendance a
          JOIN Employee e ON a.EmpID = e.EmpID ORDER BY a.Date DESC, a.AttID`,
    params: [],
  };
}

router.get('/', authRequired, requireRole('admin', 'hr', 'manager'), (req, res) => {
  const db = getDb();
  const { sql, params } = scopedAttendanceQuery(req.user);
  res.json(db.prepare(sql).all(...params));
});

router.post('/', authRequired, requireRole('admin', 'hr'), (req, res) => {
  const { empId, date, status } = req.body;
  if (!empId || !date || !status) {
    return res.status(400).json({ error: 'empId, date, and status required' });
  }
  if (!['Present', 'Absent', 'Late', 'Remote'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  const db = getDb();
  const emp = db.prepare('SELECT EmpID FROM Employee WHERE EmpID = ?').get(empId);
  if (!emp) return res.status(404).json({ error: 'Employee not found' });

  try {
    const result = db
      .prepare('INSERT INTO Attendance (EmpID, Date, Status) VALUES (?, ?, ?)')
      .run(empId, date, status);
    const row = db.prepare('SELECT * FROM Attendance WHERE AttID = ?').get(result.lastInsertRowid);
    res.status(201).json(row);
  } catch (err) {
    if (err.message?.includes('UNIQUE')) {
      return res.status(409).json({ error: 'Attendance already recorded for this date' });
    }
    throw err;
  }
});

router.get('/employee/:empId', authRequired, (req, res) => {
  const empId = Number(req.params.empId);
  if (!assertCanAccessEmployee(req.user, empId)) {
    return res.status(403).json({ error: 'Access denied' });
  }

  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM Attendance WHERE EmpID = ? ORDER BY Date DESC')
    .all(empId);
  res.json(rows);
});

router.get('/analytics/summary', authRequired, requireRole('admin', 'hr', 'manager'), (req, res) => {
  const db = getDb();
  let byStatus, byDept;

  if (isManagerScoped(req.user)) {
    const { sql, params } = managedEmployeeFilter(req.user.empId);
    byStatus = db
      .prepare(
        `SELECT a.Status, COUNT(*) AS count FROM Attendance a
         JOIN Employee e ON a.EmpID = e.EmpID WHERE ${sql} GROUP BY a.Status`
      )
      .all(...params);
    byDept = db
      .prepare(
        `SELECT d.DeptName,
                SUM(CASE WHEN a.Status = 'Present' THEN 1 ELSE 0 END) AS present,
                SUM(CASE WHEN a.Status = 'Absent' THEN 1 ELSE 0 END) AS absent,
                COUNT(*) AS total
         FROM Attendance a
         JOIN Employee e ON a.EmpID = e.EmpID
         JOIN Department d ON e.DeptID = d.DeptID
         WHERE ${sql}
         GROUP BY d.DeptID`
      )
      .all(...params);
  } else {
    byStatus = db
      .prepare(`SELECT Status, COUNT(*) AS count FROM Attendance GROUP BY Status`)
      .all();
    byDept = db
      .prepare(
        `SELECT d.DeptName,
                SUM(CASE WHEN a.Status = 'Present' THEN 1 ELSE 0 END) AS present,
                SUM(CASE WHEN a.Status = 'Absent' THEN 1 ELSE 0 END) AS absent,
                COUNT(*) AS total
         FROM Attendance a
         JOIN Employee e ON a.EmpID = e.EmpID
         JOIN Department d ON e.DeptID = d.DeptID
         GROUP BY d.DeptID`
      )
      .all();
  }
  res.json({ byStatus, byDept });
});

export default router;
