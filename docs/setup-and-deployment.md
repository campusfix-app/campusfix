# Local Setup, Environment Variables & Deployment

## Prerequisites

| Tool | Version | Why |
| --- | --- | --- |
| Git | any | clone |
| Docker + Docker Compose | recent | local PostgreSQL (`postgres:17-alpine`) |
| JDK | **25** | `java.version` in `pom.xml`; the Dockerfile uses `maven:3.9-eclipse-temurin-25` / `eclipse-temurin:25-jre` |
| Node.js + npm | current LTS | Vite 8, React 19 |

Maven is not required; use the wrapper (`./mvnw`).

## 1. PostgreSQL

`backend/docker-compose.yml` defines one service, `campusfix-db` (`postgres:17-alpine`, port `5432`, volume `campusfix_pgdata`, health check via `pg_isready`).

```bash
cd backend
docker compose up -d
docker compose ps          # wait for "healthy"
```

Compose reads `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` (from your shell or a `.env` file next to it). **Its default password is `change_me`, but the application's default is `campusfix`.** Always set `POSTGRES_PASSWORD` explicitly so both agree.

## 2. Backend

Create `backend/.env` (git-ignored):

```dotenv
POSTGRES_DB=campusfix
POSTGRES_USER=campusfix_user
POSTGRES_PASSWORD=change_me

# first-run bootstrap (see "Startup seeding")
APP_SEED_ENABLED=true
SEED_ADMIN_EMAIL=admin@campus.test
SEED_ADMIN_PASSWORD=ChangeMe123!

# dev only: print raw password-reset tokens in the log
APP_MAIL_LOG_TOKEN=true
```

Run it either way:

```bash
# A) helper script: loads .env, starts Postgres, waits for readiness, runs the app
./dev.sh

# B) manually
set -a; source .env; set +a
docker compose up -d
./mvnw spring-boot:run
```

The API listens on `0.0.0.0:8080` with context path `/api`. On startup Flyway applies `V1` to `V10`, then Hibernate validates the entities, then `StartupSeeder` runs if enabled.

Useful commands:

```bash
./mvnw test                       # currently only a context-loads smoke test (needs the DB)
./mvnw -DskipTests package        # builds target/*.jar
docker build -t campusfix-api .   # production image (multi-stage, Java 25)
```

> `backend/.env.example` currently contains values from an unrelated project (`VITE_API_BASE_URL=.../api/tour`). Replace it with the block above.

## 3. Frontend

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```dotenv
VITE_API_BASE_URL=http://localhost:8080/api
```

```bash
npm run dev       # http://localhost:5173
```

Two ways to reach the API in development:

| Mode | `VITE_API_BASE_URL` | Notes |
| --- | --- | --- |
| Direct (recommended) | `http://localhost:8080/api` | Works because CORS allows `http://localhost:5173` with credentials; cookies are same-site (`localhost`). |
| Vite proxy | `/api` | `vite.config.js` proxies `/api` to a **hard-coded LAN IP** (`http://10.240.216.204:8080`). Change `target` to `http://localhost:8080` first. |

`VITE_*` variables are inlined at build time. Restart `npm run dev` after editing `.env`.

## Environment variables

### Backend

Read through `application.yml`; Spring relaxed binding also lets any property be overridden by an environment variable (e.g. `SERVER_PORT`).

| Variable | Default | Purpose |
| --- | --- | --- |
| `POSTGRES_DB` | `campusfix` | Database name in the JDBC URL. |
| `POSTGRES_USER` | `campusfix_user` | DB user. |
| `POSTGRES_PASSWORD` | `campusfix` | DB password. |
| `APP_SEED_ENABLED` | `false` | Master switch for `StartupSeeder`. |
| `APP_SEED_BUILDINGS_ENABLED` | `true` | When seeding is on, also create the default buildings. |
| `SEED_ADMIN_EMAIL` | *(empty)* | Seed admin email; admin seeding is skipped if this or the password is blank. |
| `SEED_ADMIN_PASSWORD` | *(empty)* | Seed admin password (BCrypt-hashed on insert). |
| `SEED_ADMIN_EMPLOYEE_ID` | `ADMIN-001` | |
| `SEED_ADMIN_FIRST_NAME` | `System` | |
| `SEED_ADMIN_LAST_NAME` | `Admin` | |
| `RESET_TOKEN_TTL_MINUTES` | `20` | Lifetime of password-reset tokens. |
| `APP_MAIL_LOG_TOKEN` | `false` | If `true`, logs raw reset tokens (**dev only**). |
| `SMTP_HOST` | *(empty)* | Only changes the log message today; no mail sender is implemented. |

**Database host and port are not variables.** The JDBC URL is `jdbc:postgresql://localhost:5432/${POSTGRES_DB}`. For Neon (or any remote DB) override the standard Spring properties instead, for example:

```dotenv
SPRING_DATASOURCE_URL=jdbc:postgresql://<neon-host>/<db>?sslmode=require
SPRING_DATASOURCE_USERNAME=<user>
SPRING_DATASOURCE_PASSWORD=<password>
```

Also fixed in `application.yml`: `server.address=0.0.0.0`, `server.port=8080`, context path `/api`, session cookie `HttpOnly` + `SameSite=Lax`.

### Frontend

| Variable | Example | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:8080/api` (dev), `/api` (Vercel) | Prefix for every API call. Required; the app throws without it. |

## Startup seeding

`StartupSeeder` is an `ApplicationRunner` that runs once per boot, inside a transaction, and is **idempotent**:

- Does nothing unless `APP_SEED_ENABLED=true`.
- **Admin:** skipped if email or password is blank; skipped (logged) if a staff user with that email already exists; otherwise inserts an active `ADMIN` with the configured employee id and names.
- **Buildings** (if `APP_SEED_BUILDINGS_ENABLED`): inserts any missing code from this list and skips existing ones.

| Code | Name | Zone |
| --- | --- | --- |
| `SCI` | Science Block | North Campus |
| `LIB` | Main Library | Central Campus |
| `ENG` | Engineering Hall | East Campus |
| `ADM` | Administration Building | Central Campus |

Seeding is how the **first admin** is created, since `POST /staff/auth/register` itself requires an admin session. After that, create further staff through the API and turn seeding off.

## Smoke tests

Assumes the backend on `localhost:8080`, seeding enabled, and `jq` optional.

```bash
API=http://localhost:8080/api

# 1. Public feed (should be 200, possibly [])
curl -i $API/issue/all

# 2. Register + log in as a reporter (cookie jar: reporter.txt)
curl -i -X POST $API/auth/register -H 'Content-Type: application/json' \
  -d '{"username":"alice_01","password":"Passw0rd!","firstName":"Alice"}'
curl -i -c reporter.txt -X POST $API/auth/login -H 'Content-Type: application/json' \
  -d '{"username":"alice_01","password":"Passw0rd!"}'
curl -b reporter.txt $API/auth/me

# 3. Validation contract (expect 400 with an "errors" map: spaces are not allowed)
curl -i -X POST $API/auth/register -H 'Content-Type: application/json' \
  -d '{"username":"bad name!","password":"short","firstName":"A"}'

# 4. Create an issue (buildingId 1 exists if buildings were seeded)
curl -i -b reporter.txt -X POST $API/issue/create -H 'Content-Type: application/json' \
  -d '{"buildingId":1,"areaType":"LAB","issueType":"NETWORK","severity":"MEDIUM","room":"204","title":"Wi-Fi drops","description":"Drops every few minutes"}'

# 5. Same request again (expect 409 "Issue already reported")
curl -i -b reporter.txt -X POST $API/issue/create -H 'Content-Type: application/json' \
  -d '{"buildingId":1,"areaType":"LAB","issueType":"NETWORK","severity":"MEDIUM","room":"204","title":"Wi-Fi drops","description":"Drops every few minutes"}'

# 6. Me too from a second reporter (expect 200, reportCount 2)
curl -s -X POST $API/auth/register -H 'Content-Type: application/json' \
  -d '{"username":"bob_02","password":"Passw0rd!","firstName":"Bob"}' >/dev/null
curl -s -c bob.txt -X POST $API/auth/login -H 'Content-Type: application/json' \
  -d '{"username":"bob_02","password":"Passw0rd!"}' >/dev/null
curl -i -b bob.txt -X POST $API/issue/1/metoo

# 7. Staff login and admin-only access
curl -i -c admin.txt -X POST $API/staff/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"admin@campus.test","password":"ChangeMe123!"}'
curl -b admin.txt $API/admin/buildings
curl -i -b reporter.txt $API/admin/buildings        # expect 403 for a reporter

# 8. Immediate ban enforcement
curl -b admin.txt $API/admin/users                   # find bob's id (say 2)
curl -i -b admin.txt -X PATCH $API/admin/users/2/ban
curl -i -b bob.txt $API/issue/mine                   # expect 403 (Account is disabled / session expired)
curl -i -b admin.txt -X PATCH $API/admin/users/2/unban

# 9. Admin updates an issue
curl -i -b admin.txt -X PATCH $API/admin/issue/update/1 -H 'Content-Type: application/json' \
  -d '{"status":"IN_PROGRESS","statusNote":"Technician assigned"}'

# 10. Forgot / reset password (with APP_MAIL_LOG_TOKEN=true, read the token from the server log)
curl -i -X POST $API/auth/forgot-password -H 'Content-Type: application/json' -d '{"identifier":"alice_01"}'
curl -i -X POST $API/auth/forgot-password -H 'Content-Type: application/json' -d '{"identifier":"nobody_here"}'  # same 202
curl -i -X POST $API/auth/reset-password -H 'Content-Type: application/json' \
  -d '{"token":"<token from log>","newPassword":"NewPassw0rd!"}'

# 11. Change password (the reset in step 10 revoked old sessions, so log in again first;
#     afterwards this session is revoked too and the next call fails)
curl -s -c reporter.txt -X POST $API/auth/login -H 'Content-Type: application/json' \
  -d '{"username":"alice_01","password":"NewPassw0rd!"}' >/dev/null
curl -i -b reporter.txt -X POST $API/auth/change-password -H 'Content-Type: application/json' \
  -d '{"currentPassword":"NewPassw0rd!","newPassword":"AnotherPass1!"}'
```

Expected behaviours not covered by controller code (unauthenticated access status, Swagger availability) should be recorded here after you run them.

## Release checklist

**Before deploy**

- [ ] `./mvnw -DskipTests package` and `npm run build` succeed; `npm run lint` is clean.
- [ ] New schema changes are **new** Flyway files (never edit `V1` to `V10`); entities still pass `ddl-auto: validate`.
- [ ] Smoke tests above pass against a fresh database.
- [ ] The database contains the buildings the frontend submits (ids in `buildingsApi.js`).
- [ ] No secrets committed (`git ls-files | grep -E '\.env|cookie'`).

**Render (backend) environment**

- [ ] `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD` pointing at Neon (SSL enabled).
- [ ] `APP_SEED_ENABLED=true` with strong `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` for the first deploy only, then `false`.
- [ ] `APP_MAIL_LOG_TOKEN` unset or `false`; `RESET_TOKEN_TTL_MINUTES` set deliberately.
- [ ] The port Render routes to matches the one the app binds (`server.port` is fixed at `8080`; add `SERVER_PORT=$PORT` or set the service port accordingly. **Verify in Render**).

**Vercel (frontend)**

- [ ] `VITE_API_BASE_URL=/api`.
- [ ] `vercel.json` rewrite destination equals the current Render URL.

**After deploy**

- [ ] `GET <site>/api/issue/all` returns `200` through the Vercel rewrite.
- [ ] Log in as admin on the live site, create a test issue as a reporter, ban/unban a test reporter, then clean up.
- [ ] Check the Render log for Flyway success and the seeder message.

## Deployment topology

| Component | Host | Source of config |
| --- | --- | --- |
| React SPA | Vercel (`campusfix-tan-five.vercel.app`) | `frontend/vercel.json`, Vercel env vars |
| Spring Boot API | Render (`campusfix-prqn.onrender.com`, from `vercel.json`) | `backend/Dockerfile`, Render env vars |
| PostgreSQL | Neon | Render env vars |

Sessions (HTTP sessions and the session registry) live in the API process's memory. A restart or redeploy signs everyone out, and running more than one instance would require shared session storage (for example Spring Session) and a shared registry.

## Load test

`backend/loadtest.js` is a k6 script (ramp to 100 virtual users, p95 < 1500 ms, failure rate < 1%). It currently targets `https://campusfix-prqn.onrender.com/api/issues/mine`, which is not a real route (the endpoint is `/api/issue/mine`) and requires a session. Point it at `/api/issue/all` for a meaningful public-read test, and watch Hikari pool usage and the per-request `is_active` lookup under load.
