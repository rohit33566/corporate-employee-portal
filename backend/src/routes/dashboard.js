import { Router } from 'express';
import { getDb } from '../db.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();

router.get('/stats', authRequired, (req, res) => {
  const db = getDb();
  const { role, empId } = req.user;

  const stats = {
    employees: db.prepare('SELECT COUNT(*) AS c FROM Employee').get().c,
    departments: db.prepare('SELECT COUNT(*) AS c FROM Department').get().c,
    projects: db.prepare('SELECT COUNT(*) AS c FROM Project').get().c,
    pendingLeaves: db
      .prepare(`SELECT COUNT(*) AS c FROM LeaveRequest WHERE Status = 'Pending'`)
      .get().c,
    announcements: db.prepare('SELECT COUNT(*) AS c FROM Announcement').get().c,
  };

  if (empId) {
    stats.myPendingLeaves = db
      .prepare(`SELECT COUNT(*) AS c FROM LeaveRequest WHERE EmpID = ? AND Status = 'Pending'`)
      .get(empId).c;
    stats.myAttendance = db
      .prepare(`SELECT Status, Date FROM Attendance WHERE EmpID = ? ORDER BY Date DESC LIMIT 5`)
      .all(empId);
    stats.myPayroll = db
      .prepare(`SELECT NetSalary, PayPeriod FROM Payroll WHERE EmpID = ? ORDER BY PayPeriod DESC LIMIT 1`)
      .get(empId);
  }

  if (['admin', 'hr', 'manager'].includes(role)) {
    stats.attendanceSummary = db
      .prepare(
        `SELECT Status, COUNT(*) AS count FROM Attendance GROUP BY Status`
      )
      .all();
  }

  res.json(stats);
});

export default router;
