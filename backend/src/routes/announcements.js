import { Router } from 'express';
import { getDb } from '../db.js';
import { authRequired, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', authRequired, (req, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT a.AnnID, a.AnnText, a.AnnDate, e.Name AS AuthorName
       FROM Announcement a
       LEFT JOIN Employee e ON a.EmpID = e.EmpID
       ORDER BY a.AnnDate DESC, a.AnnID DESC`
    )
    .all();
  res.json(rows);
});

router.post('/', authRequired, requireRole('admin', 'hr'), (req, res) => {
  const { annText, empId } = req.body;
  if (!annText) return res.status(400).json({ error: 'Announcement text required' });

  const db = getDb();
  const authorId = empId ?? req.user.empId ?? null;
  const result = db
    .prepare('INSERT INTO Announcement (AnnText, EmpID) VALUES (?, ?)')
    .run(annText, authorId);

  const row = db
    .prepare(
      `SELECT a.*, e.Name AS AuthorName FROM Announcement a
       LEFT JOIN Employee e ON a.EmpID = e.EmpID WHERE a.AnnID = ?`
    )
    .get(result.lastInsertRowid);
  res.status(201).json(row);
});

export default router;
