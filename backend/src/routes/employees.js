import { Router } from 'express';
import { getDb } from '../db.js';
import { authRequired, requireRole } from '../middleware/auth.js';
import { assertCanAccessEmployee, isManagerScoped, managedEmployeeFilter } from '../middleware/scope.js';

const router = Router();

router.get('/', authRequired, requireRole('admin', 'hr', 'manager'), (req, res) => {
  const db = getDb();
  let rows;
  if (isManagerScoped(req.user)) {
    const { sql, params } = managedEmployeeFilter(req.user.empId);
    rows = db
      .prepare(
        `SELECT e.EmpID, e.Name, e.Email, e.Phone, e.DeptID, d.DeptName
         FROM Employee e LEFT JOIN Department d ON e.DeptID = d.DeptID
         WHERE ${sql} ORDER BY e.EmpID`
      )
      .all(...params);
  } else {
    rows = db
      .prepare(
        `SELECT e.EmpID, e.Name, e.Email, e.Phone, e.DeptID, d.DeptName
         FROM Employee e LEFT JOIN Department d ON e.DeptID = d.DeptID
         ORDER BY e.EmpID`
      )
      .all();
  }
  res.json(rows);
});

router.get('/:empId', authRequired, (req, res) => {
  const empId = Number(req.params.empId);
  if (!assertCanAccessEmployee(req.user, empId)) {
    return res.status(403).json({ error: 'Access denied' });
  }

  const db = getDb();
  const row = db
    .prepare(
      `SELECT e.EmpID, e.Name, e.Email, e.Phone, e.DeptID, d.DeptName
       FROM Employee e LEFT JOIN Department d ON e.DeptID = d.DeptID
       WHERE e.EmpID = ?`
    )
    .get(empId);

  if (!row) return res.status(404).json({ error: 'Employee not found' });

  const projects = db
    .prepare(
      `SELECT p.ProjID, p.ProjName, p.Status, p.DueDate
       FROM WorksOn w JOIN Project p ON w.ProjID = p.ProjID
       WHERE w.EmpID = ?`
    )
    .all(empId);

  res.json({ ...row, projects });
});

router.patch('/:empId', authRequired, (req, res) => {
  const empId = Number(req.params.empId);
  const { role } = req.user;
  if (!assertCanAccessEmployee(req.user, empId)) {
    return res.status(403).json({ error: 'Access denied' });
  }
  if (!['admin', 'hr', 'employee'].includes(role)) {
    return res.status(403).json({ error: 'Access denied' });
  }

  const { name, email, phone } = req.body;
  const db = getDb();
  const existing = db.prepare('SELECT EmpID FROM Employee WHERE EmpID = ?').get(empId);
  if (!existing) return res.status(404).json({ error: 'Employee not found' });

  db.prepare(
    `UPDATE Employee SET
      Name = COALESCE(?, Name),
      Email = COALESCE(?, Email),
      Phone = COALESCE(?, Phone)
     WHERE EmpID = ?`
  ).run(name ?? null, email ?? null, phone ?? null, empId);

  const updated = db
    .prepare(
      `SELECT e.*, d.DeptName FROM Employee e
       LEFT JOIN Department d ON e.DeptID = d.DeptID WHERE e.EmpID = ?`
    )
    .get(empId);
  res.json(updated);
});

export default router;
