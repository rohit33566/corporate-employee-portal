import { Router } from 'express';
import { getDb } from '../db.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();

router.get('/', authRequired, (req, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT p.ProjID, p.ProjName, p.DueDate, p.Status,
              d.DeptName, e.Name AS ManagerName,
              (SELECT COUNT(*) FROM WorksOn w WHERE w.ProjID = p.ProjID) AS teamSize
       FROM Project p
       LEFT JOIN Department d ON p.DeptID = d.DeptID
       LEFT JOIN Employee e ON p.ManagerID = e.EmpID
       ORDER BY p.ProjID`
    )
    .all();
  res.json(rows);
});

router.get('/:projId/team', authRequired, (req, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT e.EmpID, e.Name, e.Email, d.DeptName
       FROM WorksOn w
       JOIN Employee e ON w.EmpID = e.EmpID
       LEFT JOIN Department d ON e.DeptID = d.DeptID
       WHERE w.ProjID = ?`
    )
    .all(Number(req.params.projId));
  res.json(rows);
});

export default router;
