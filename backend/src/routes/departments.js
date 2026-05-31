import { Router } from 'express';
import { getDb } from '../db.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();

router.get('/', authRequired, (req, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT d.DeptID, d.DeptName,
              COUNT(DISTINCT e.EmpID) AS employeeCount,
              COUNT(DISTINCT p.ProjID) AS projectCount
       FROM Department d
       LEFT JOIN Employee e ON e.DeptID = d.DeptID
       LEFT JOIN Project p ON p.DeptID = d.DeptID
       GROUP BY d.DeptID`
    )
    .all();
  res.json(rows);
});

router.get('/:deptId/projects', authRequired, (req, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT p.*, e.Name AS ManagerName
       FROM Project p
       LEFT JOIN Employee e ON p.ManagerID = e.EmpID
       WHERE p.DeptID = ?`
    )
    .all(Number(req.params.deptId));
  res.json(rows);
});

export default router;
