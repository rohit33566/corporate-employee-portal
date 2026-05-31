import { Router } from 'express';
import { getDb } from '../db.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();

router.get('/nor-projects', authRequired, (req, res) => {
  const db = getDb();
  const projects = db
    .prepare(
      `SELECT np.*, c.ClientEmail, c.ClientAddress
       FROM NorProject np
       LEFT JOIN Client c ON np.ClientName = c.ClientName`
    )
    .all();

  const result = projects.map((p) => {
    const technologies = db
      .prepare('SELECT Technology FROM ProjectTechnology WHERE ProjectID = ?')
      .all(p.ProjectID)
      .map((t) => t.Technology);
    const team = db
      .prepare(
        `SELECT e.EmpID, e.Name FROM NorWorksOn n
         JOIN Employee e ON n.EmpID = e.EmpID WHERE n.ProjectID = ?`
      )
      .all(p.ProjectID);
    return { ...p, technologies, team };
  });
  res.json(result);
});

router.get('/old-project-comparison', authRequired, (req, res) => {
  const db = getDb();
  const old = db.prepare('SELECT * FROM OldProject').all();
  const normalized = db.prepare('SELECT COUNT(*) AS c FROM NorProject').get();
  res.json({
    message: 'Demonstrates 1NF–5NF decomposition from unnormalized OldProject',
    unnormalizedRows: old,
    normalizedProjectCount: normalized.c,
  });
});

export default router;
