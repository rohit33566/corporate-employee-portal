import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { getDb } from '../db.js';
import { signToken, authRequired } from '../middleware/auth.js';

const router = Router();

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }

  const db = getDb();
  const user = db
    .prepare(
      `SELECT u.UserID, u.Username, u.PasswordHash, u.EmpID, u.Status,
              r.RoleName AS role, r.Permissions
       FROM User u
       JOIN Role r ON u.RoleID = r.RoleID
       WHERE u.Username = ?`
    )
    .get(username);

  if (!user || user.Status !== 'active') {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  if (!bcrypt.compareSync(password, user.PasswordHash)) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  db.prepare(`UPDATE User SET LastLogin = datetime('now') WHERE UserID = ?`).run(
    user.UserID
  );

  let employee = null;
  if (user.EmpID) {
    employee = db
      .prepare(
        `SELECT e.*, d.DeptName FROM Employee e
         LEFT JOIN Department d ON e.DeptID = d.DeptID
         WHERE e.EmpID = ?`
      )
      .get(user.EmpID);
  }

  const token = signToken({
    userId: user.UserID,
    username: user.Username,
    role: user.role,
    empId: user.EmpID,
    permissions: user.Permissions,
  });

  res.json({
    token,
    user: {
      userId: user.UserID,
      username: user.Username,
      role: user.role,
      empId: user.EmpID,
      permissions: user.Permissions,
      employee,
    },
  });
});

router.get('/me', authRequired, (req, res) => {
  const db = getDb();
  const user = db
    .prepare(
      `SELECT u.UserID, u.Username, u.EmpID, u.Status, u.LastLogin,
              r.RoleName AS role, r.Permissions
       FROM User u JOIN Role r ON u.RoleID = r.RoleID
       WHERE u.UserID = ?`
    )
    .get(req.user.userId);

  let employee = null;
  if (user.EmpID) {
    employee = db
      .prepare(
        `SELECT e.*, d.DeptName FROM Employee e
         LEFT JOIN Department d ON e.DeptID = d.DeptID WHERE e.EmpID = ?`
      )
      .get(user.EmpID);
  }

  res.json({ ...user, employee });
});

export default router;
