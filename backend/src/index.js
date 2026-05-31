import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { initSchema, getDb } from './db.js';
import authRoutes from './routes/auth.js';
import employeeRoutes from './routes/employees.js';
import departmentRoutes from './routes/departments.js';
import projectRoutes from './routes/projects.js';
import announcementRoutes from './routes/announcements.js';
import payrollRoutes from './routes/payroll.js';
import leaveRoutes from './routes/leave.js';
import attendanceRoutes from './routes/attendance.js';
import normalizedRoutes from './routes/normalized.js';
import dashboardRoutes from './routes/dashboard.js';
import managedRoutes from './routes/managed.js';

const PORT = process.env.PORT || 3001;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FRONTEND_DIST = path.join(__dirname, '..', '..', 'frontend', 'dist');
const hasFrontendBuild = fs.existsSync(path.join(FRONTEND_DIST, 'index.html'));

initSchema();
getDb();

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'Corporate Employee Portal API' });
});

app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/payroll', payrollRoutes);
app.use('/api/leave', leaveRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/normalized', normalizedRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/managed', managedRoutes);

if (hasFrontendBuild) {
  app.use(express.static(FRONTEND_DIST));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(FRONTEND_DIST, 'index.html'));
  });
} else {
  app.get('/', (_req, res) => {
    res.type('html').send(`<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>Corporate Employee Portal</title></head>
<body style="font-family:system-ui;max-width:520px;margin:3rem auto;padding:0 1rem">
  <h1>Corporate Employee Portal</h1>
  <p>The API is running, but the web UI is not built yet.</p>
  <p><strong>Option A (development):</strong> run <code>npm run dev:web</code> in another terminal, then open
  <a href="http://localhost:5173">http://localhost:5173</a></p>
  <p><strong>Option B (single URL):</strong> run <code>npm run start</code> from the project root — serves the app at
  <a href="http://localhost:${PORT}">http://localhost:${PORT}</a></p>
</body></html>`);
  });
}

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  if (hasFrontendBuild) {
    console.log(`Corporate Employee Portal running at http://localhost:${PORT}`);
  } else {
    console.log(`API running at http://localhost:${PORT} — open http://localhost:5173 for the UI (npm run dev:web)`);
  }
});
