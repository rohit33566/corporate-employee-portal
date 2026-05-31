# Corporate Employee Portal — Implementation Summary

This document aligns the built system with the academic project report, ER diagram, SQL queries, and normalization section.

## Abstract (implemented)

The portal centralizes employee data, HR communication, and administrative tasks using a DBMS (SQLite) with constraints and foreign keys. **RBAC** limits access by role. Employees use self-service for profiles, leave, payroll, and attendance; HR and managers use analytics and approval workflows.

## Entities implemented

| Entity | Primary key | Notes |
|--------|-------------|--------|
| Employee | EmpID | Linked to Department; optional password hash |
| Department | DeptID | |
| Project | ProjID | ManagerID, DueDate, Status |
| Role | RoleID | Permissions string |
| User | UserID | 1:1 with Employee where applicable |
| Payroll | PayrollID | Salary, Bonus, Deductions, NetSalary |
| Attendance | AttID | Unique (EmpID, Date) |
| LeaveRequest | LeaveID | LeaveType, Status workflow |
| Announcement | AnnID | Posted by admin/HR employee |

## Relationships

- **WorksFor** (EmpID, DeptID) — N:M bridge; also DeptID on Employee for N:1
- **WorksOn** (EmpID, ProjID) — Employee ↔ Project N:M
- **Manages** (ManagerID, DeptID) — Manager per department
- **User Has Role** — N:1
- **Employee Represents User** — 1:1

## Normalization (1NF–5NF)

| Form | Issue | Solution in schema |
|------|--------|-------------------|
| 1NF | Comma-separated technologies/employees | `ProjectTechnology`, `NorWorksOn` |
| 2NF | Client attrs depend on ClientName | `Client` table |
| 3NF | Transitive client email/address | FK ClientName in `NorProject` only |
| 4NF | Multivalued tech + employees | Separate bridge tables |
| 5NF | Join dependencies | Lossless decomposition via `NorWorksOn` + `ProjectTechnology` |

`OldProject` retains the unnormalized example for comparison in the admin UI.

## Design thinking mapping

1. **Empathize** — Self-service vs HR dashboards by role  
2. **Define** — Single portal for records, leave, payroll, attendance  
3. **Ideate** — RBAC, analytics, normalized client/project domain  
4. **Prototype** — This repository  
5. **Test** — Demo users with distinct permissions  

## Queries

All report `CREATE TABLE` / `INSERT` patterns are reflected in `backend/database/schema.sql` and `backend/src/seed.js`, extended with User/Role and upgraded Project fields.
