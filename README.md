# CampusFix

**Crowdsourced campus maintenance tracking with duplicate prevention, "Me too" upvoting and SLA escalation.**

Broken projectors, dead Wi-Fi, leaking pipes and flickering lights often stay broken for weeks because nobody knows who to tell, or thirty people report the same thing. CampusFix gives a campus **one place** to report a problem, see whether it is already reported, add a "Me too" instead of a duplicate, and follow the repair. Staff triage issues, change status and add notes. Issues that sit past their SLA are automatically flagged as escalated.

- **Live app:** <https://campusfix-tan-five.vercel.app/>
- **Repository:** <https://github.com/campusfix-app/campusfix>
- **Docs:** see [Documentation index](#documentation-index)

> This documentation was written from the source in `frontend/` and `backend/` (not from the previous README, which described JWT auth and a pending backend). Where behaviour could not be confirmed from code alone it is marked **Verify at runtime**. Discrepancies found while reading the code are collected in [`docs/known-issues.md`](docs/known-issues.md).

---

## What it does

| Capability | How it works |
| --- | --- |
| Public issue feed | `GET /api/issue/all` is public. The React feed filters by area and status, searches client-side, and sorts by recency, report count or overdue. |
| Report an issue | A logged-in reporter submits building, area type, issue type, room, title and description. The server sets status `PENDING` and computes `sla_due_at` from severity. |
| Duplicate prevention | **Client:** before submitting, the form looks for an open issue with the same building, room and type and offers "add your voice". **Server:** the same reporter cannot create a second unresolved, non-escalated issue for the same building + area + type + room (`409`). |
| "Me too" | `POST /api/issue/{id}/metoo` records one vote per reporter (unique constraint) and atomically increments `report_count`. The creator cannot vote on their own issue. |
| SLA escalation | `HIGH` = 24 h, `MEDIUM` = 3 days, `LOW` = 7 days. A scheduled job (every 60 s) and the create / me-too paths flag unresolved overdue issues as `escalated = true`. |
| Staff workflow | Admins change status, severity and notes in the staff dashboard, and ban/unban reporters. |
| Account security | Session cookies, BCrypt, immediate ban enforcement, change / forgot / reset password. |

## User roles

| Role | Account table | Login | What the code actually grants |
| --- | --- | --- | --- |
| *Anonymous* | none | none | `GET /api/issue/all` and the SPA's public pages. |
| `REPORTER` | `reporter_users` | `POST /api/auth/login` (username + password) | Create issues, "Me too", list own reported / voted issues, change password. Authority `ROLE_REPORTER`. |
| `ADMIN` | `staff_users` | `POST /api/staff/auth/login` (email + password) | Everything under `/api/admin/**` (buildings, reporters, issue updates) and `POST /api/staff/auth/register`. Staff dashboard at `/staff`. |
| `DISPATCHER` | `staff_users` | same as `ADMIN` | Valid role in the schema and registration, but **no dedicated permissions yet**: no endpoint or UI is restricted to it. Cannot use `/admin/**`. |
| `TECHNICIAN` | `staff_users` | same as `ADMIN` | Same as `DISPATCHER`. `specialty` (`ELECTRICAL`, `PLUMBING`, `HVAC`, `IT`, `CARPENTRY`, `GENERAL`) is stored but not used by any logic. |

The frontend calls reporters `STUDENT` internally (a fallback label; the backend never returns a role for reporters).

---

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite 8, React Router 7, Tailwind CSS 4 (`@tailwindcss/vite`), Framer Motion, Lucide icons, ESLint. Hosted on **Vercel**. |
| Backend | Java 25, Spring Boot 4.2.0, Spring Security (session cookies), Spring Data JPA / Hibernate (`ddl-auto: validate`), Flyway, MapStruct, Lombok, Jakarta Bean Validation, springdoc-openapi 3.2.1, Actuator. Container build via `backend/Dockerfile`. Hosted on **Render** (`campusfix-prqn.onrender.com`, from `frontend/vercel.json`). |
| Database | PostgreSQL (local: `postgres:17-alpine` via Docker Compose; hosted: Neon). |
| Auth | Server-side `JSESSIONID` session, `HttpOnly`, `SameSite=Lax`. **No JWT.** |

## Architecture

```mermaid
flowchart LR
    B[Browser<br/>React SPA] -->|HTTPS| V[Vercel<br/>static site + rewrite]
    V -->|"/api/* rewrite"| R[Render<br/>Spring Boot :8080<br/>context path /api]
    R -->|JDBC| N[(PostgreSQL<br/>Neon)]

    subgraph Spring Boot
      F1[Spring Security chain<br/>session + SessionRegistry] --> F2[ActiveAccountEnforcementFilter<br/>re-checks is_active in DB]
      F2 --> C[Controllers] --> S[Services] --> Rp[JPA repositories]
      J[@Scheduled escalation job<br/>every 60 s] --> Rp
      M[Flyway V1..V10] --> Rp
    end
```

Why this matters: `frontend/vercel.json` rewrites `/api/:path*` to the Render service, so the browser talks to its own origin and the session cookie stays first-party. That is why CORS in `SecurityConfig` only allows `http://localhost:5173` (local development).

### Repository layout

```text
campusfix/
├── backend/                      Spring Boot API (context path /api)
│   ├── src/main/java/com/campusfix/
│   │   ├── config/StartupSeeder.java
│   │   ├── controllers/          IssueController, Admin*Controller
│   │   ├── security/             config, controller, dto, filter, service, userDetail, repository
│   │   ├── services/             IssueService, BuildingService, AdminUserService
│   │   ├── entities/             dmo/ (JPA), enums/, base/
│   │   ├── dto/  mappers/  repositories/  exceptions/  exceptionHandler/  validation/
│   ├── src/main/resources/       application.yml, db/migration/V1..V10
│   ├── Dockerfile  docker-compose.yml  dev.sh  loadtest.js
├── frontend/                     React + Vite SPA
│   ├── src/{App.jsx, pages/, components/, context/, api/, utils/, data/}
│   └── vercel.json  vite.config.js
└── docs/                         this documentation
```

## Quick start

```bash
git clone https://github.com/campusfix-app/campusfix.git
cd campusfix

# 1) Backend + database (needs Docker, Java 25)
cd backend
cat > .env <<'EOF'
POSTGRES_DB=campusfix
POSTGRES_USER=campusfix_user
POSTGRES_PASSWORD=change_me
APP_SEED_ENABLED=true
SEED_ADMIN_EMAIL=admin@campus.test
SEED_ADMIN_PASSWORD=ChangeMe123!
APP_MAIL_LOG_TOKEN=true
EOF
./dev.sh            # starts Postgres, then ./mvnw spring-boot:run  -> http://localhost:8080/api

# 2) Frontend (new terminal)
cd frontend
echo 'VITE_API_BASE_URL=http://localhost:8080/api' > .env
npm install
npm run dev         # -> http://localhost:5173
```

Full instructions, every environment variable, smoke tests and deployment notes: [`docs/setup-and-deployment.md`](docs/setup-and-deployment.md).

## Documentation index

| Document | Contents |
| --- | --- |
| [`docs/database.md`](docs/database.md) | Flyway migrations V1 to V10, tables, constraints, ER diagram, JPA mapping notes. |
| [`docs/api-reference.md`](docs/api-reference.md) | Every endpoint, auth requirement, DTO validation rules, error contract. |
| [`docs/security-and-workflows.md`](docs/security-and-workflows.md) | Sessions, BCrypt, ban enforcement, password flows, issue creation, duplicates, Me too, SLA escalation. |
| [`docs/frontend.md`](docs/frontend.md) | Routes, pages, components, auth context, API layer, user flows. |
| [`docs/setup-and-deployment.md`](docs/setup-and-deployment.md) | Local setup, environment variables, seeding, Vercel / Render / Neon, smoke tests. |
| [`docs/known-issues.md`](docs/known-issues.md) | Bugs, risks and stale files found while documenting. |

## Team

| Role | Name | GitHub |
| --- | --- | --- |
| Frontend (React + Vite) | Eyosiyas Desta | [@eyosiyasdesta](https://github.com/eyosiyasdesta) |
| Backend (Spring Boot + PostgreSQL) | Kena Zewude | [@donum-006](https://github.com/donum-006) |

## Contributing workflow

Never push to `main` directly. Branch (`feat/…`, `fix/…`, `docs/…`), commit with `feat:` / `fix:` / `docs:` / `chore:` prefixes, open a pull request, and have your teammate review it. Never commit `.env` files or secrets.
