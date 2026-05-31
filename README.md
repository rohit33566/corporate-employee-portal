# Corporate Employee Portal

A full-stack **Corporate Employee Portal** built from your project report and ER diagrams. It implements employee self-service, HR workflows, role-based access control (RBAC), and the normalized database design from your normalization section.

## Features

| Area | Capabilities |
|------|----------------|
| **RBAC** | Roles: `admin`, `hr`, `manager`, `employee` with JWT auth |
| **Employee self-service** | Profile updates, leave requests, payroll view, attendance history |
| **HR / Management** | Employee directory, leave approval, payroll overview, attendance analytics |
| **ER model** | Department, Employee, Project, WorksFor, WorksOn, Manages, Announcement, Leave, Attendance, Payroll, User, Role |
| **Normalization demo** | `Client`, `NorProject`, `ProjectTechnology`, `NorWorksOn` vs `OldProject` |

## Tech stack

- **Backend:** Node.js, Express, SQLite (`better-sqlite3`)
- **Frontend:** React 18, Vite, React Router
- **Auth:** JWT + bcrypt password hashing

## Quick start

### Prerequisites

- [Node.js](https://nodejs.org/) 18+ (includes npm)

### 1. Install dependencies

```bash
cd e:\corporate-employee-portal
npm run install:all
```

### 2. Initialize database and seed demo data

```bash
npm run init
```

### 3. Run the portal

**Easiest (one URL):** build + serve UI and API together on port 3001:

```bash
npm run start
```

Open **http://localhost:3001**

**Development (hot reload):** run API and Vite together:

```bash
npm run dev
```

Open **http://localhost:5173** (do not use port 3001 alone in dev unless you ran `npm run start`).

> If you only started the API and see `Cannot GET /`, either run `npm run dev:web` and use port **5173**, or run `npm run start` for port **3001**.

## Demo accounts

Password for all accounts: **`password123`**

| Username | Role | Description |
|----------|------|-------------|
| `admin` | Admin | Full access, normalization view |
| `alice` | HR | HR workflows, announcements |
| `bob` | Manager | Team oversight, leave approval |
| `charlie`, `david`, `eva` | Employee | Self-service only |

## Project structure

```
corporate-employee-portal/
├── backend/
│   ├── database/schema.sql    # Full SQL schema
│   └── src/                   # API routes, auth, seed
├── frontend/src/              # React UI
├── docs/PROJECT_REPORT.md     # Summary aligned with your report
└── README.md
```

## API endpoints (sample)

- `POST /api/auth/login` — Sign in
- `GET /api/dashboard/stats` — Dashboard metrics
- `GET /api/employees` — Employee list (HR+)
- `POST /api/leave` — Submit leave
- `PATCH /api/leave/:id/status` — Approve/reject
- `GET /api/normalized/nor-projects` — 3NF/4NF project data

## Quality features

- **Manager scoping** via `Manages` — managers only see their department’s employees, leave, payroll, and attendance
- **Route guards** — unauthorized pages show a friendly “Access denied” screen
- **HR write workflow** — record attendance (`/record-attendance`)
- **Project teams** — expand projects to view `Works_On` team members
- **Tests** — `npm run test` (manager scope unit tests)
- **CI** — GitHub Actions workflow (install, init, test, build)
- See `docs/PROJECT_QUALITY.md` for submission checklist and optional future work

## Upgrades over the base report

1. **User + Role entities** from your ER diagram with JWT RBAC
2. **Manager on Project** and project status/due dates
3. **Net salary** computed in payroll seed
4. **Attendance analytics** by department (scoped for managers)
5. **Modern web UI** instead of SQL-only demo
6. **SQLite** for zero-config local runs (schema is portable to MySQL/PostgreSQL)

## Academic use

Use `docs/PROJECT_REPORT.md` and `backend/database/schema.sql` in your submission. ER relationships match your diagrams: WorksFor (N:1), Works_On (N:M), Manages (1:N), User–Role (N:1), Employee–User (1:1).

## License

Educational / project use.
