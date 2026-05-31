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
        `SELECT p.*, e.Name, e.Email FROM Payroll p
         JOIN Employee e ON p.EmpID = e.EmpID
         WHERE ${sql} ORDER BY p.PayrollID`
      )
      .all(...params);
  } else {
    rows = db
      .prepare(
        `SELECT p.*, e.Name, e.Email FROM Payroll p
         JOIN Employee e ON p.EmpID = e.EmpID ORDER BY p.PayrollID`
      )
      .all();
  }
  res.json(rows);
});

router.get('/employee/:empId', authRequired, (req, res) => {
  const empId = Number(req.params.empId);
  if (!assertCanAccessEmployee(req.user, empId)) {
    return res.status(403).json({ error: 'Access denied' });
  }

  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM Payroll WHERE EmpID = ? ORDER BY PayPeriod DESC')
    .all(empId);
  res.json(rows);
});

export default router;
