# Project Quality Checklist

Use this document for academic submission or portfolio review.

## Implemented (production-ready demo)

| Area | Status |
|------|--------|
| ER schema + seed data | Complete |
| RBAC (4 roles, JWT) | Complete |
| Manager scoped to `Manages` table | Complete |
| Leave approval workflow | Complete |
| HR record attendance | Complete |
| Normalization demo (1NF–5NF) | Complete |
| Frontend route guards | Complete |
| Automated scope tests | `npm run test` |
| CI workflow | `.github/workflows/ci.yml` |

## Optional enhancements (future work)

| Enhancement | Why it helps |
|-------------|----------------|
| Email notifications | Mentioned in report abstract |
| User admin UI (create/disable users) | Completes User entity |
| OpenAPI / Swagger docs | Easier API review |
| Docker Compose | One-command deploy for reviewers |
| MySQL/PostgreSQL migration | Production DB |
| Performance reviews module | Extends HR beyond attendance |
| Mobile-responsive sidebar | Better UX on phones |
| Permission string enforcement | Uses `Role.Permissions` column |

## Submission package

Include in your report ZIP:

1. `README.md` — setup and demo accounts  
2. `docs/PROJECT_REPORT.md` — design + ER alignment  
3. `backend/database/schema.sql` — DDL  
4. Screenshots of Dashboard, Leave, Normalization (admin)  
5. This checklist — shows awareness of scope vs future work  

## Demo script (5 minutes)

1. Login as `charlie` → submit leave, view payroll  
2. Login as `bob` → approve leave for IT team only  
3. Login as `alice` → record attendance, post announcement  
4. Login as `admin` → normalization comparison page  
