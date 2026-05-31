import { Router } from 'express';
import { getDb } from '../db.js';
import { authRequired } from '../middleware/auth.js';
import { getManagedDeptIds } from '../middleware/scope.js';

const router = Router();

/** Departments this employee manages (Manages relationship). */
router.get('/departments', authRequired, (req, res) => {
  const empId = req.user.empId;
  if (!empId) return res.json([]);

  const db = getDb();
  const deptIds = getManagedDeptIds(empId);
  if (deptIds.length === 0) return res.json([]);

  const placeholders = deptIds.map(() => '?').join(',');
  const rows = db
    .prepare(
      `SELECT d.DeptID, d.DeptName,
              (SELECT COUNT(*) FROM Employee e WHERE e.DeptID = d.DeptID) AS employeeCount
       FROM Department d WHERE d.DeptID IN (${placeholders})`
    )
    .all(...deptIds);
  res.json(rows);
});

/** Employees in a department via WorksFor / Employee.DeptID. */
router.get('/departments/:deptId/employees', authRequired, (req, res) => {
  const deptId = Number(req.params.deptId);
  const db = getDb();

  if (req.user.role === 'manager') {
    const allowed = getManagedDeptIds(req.user.empId);
    if (!allowed.includes(deptId)) {
      return res.status(403).json({ error: 'Not your department' });
    }
  } else if (!['admin', 'hr'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Access denied' });
  }

  const rows = db
    .prepare(
      `SELECT e.EmpID, e.Name, e.Email, e.Phone FROM Employee e
       WHERE e.DeptID = ? ORDER BY e.Name`
    )
    .all(deptId);
  res.json(rows);
});

export default router;
