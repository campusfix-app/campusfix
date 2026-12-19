# Known Issues & Discrepancies

Findings from reading the code in `frontend/` and `backend/`. Severity is a suggestion. Items marked **Verify** could not be confirmed without running the system.

## Functional bugs and mismatches

| # | Severity | Finding | Where | Suggested fix |
| --- | --- | --- | --- | --- |
| 1 | High | **Escalated (overdue) issues vanish from the feed and staff dashboard.** `GET /issue/all` calls `findByEscalatedFalse()`, and the SLA job sets `escalated = true` on overdue issues. The UI has an "SLA Overdue" badge, an overdue counter and "Overdue first" sorting that can never see them via this endpoint. | `IssueService.getAllIssues`, `FeedPage`, `StaffDashboardPage` | Return all issues from `/issue/all` (or add `includeEscalated`), and let the client decide. If hiding is intentional, document it and give staff a separate overdue list. |
| 2 | High | **Hard-coded building list does not match the seeder.** The SPA ships ids 1 to 7 (ODA, LIB, ARCH, FRS, APPL, SPE, REG); the seeder creates SCI, LIB, ENG, ADM. Ids 5 to 7 return `404`, and names differ from DB rows. No public buildings endpoint exists. **Verify** what production actually contains. | `frontend/src/api/buildingsApi.js`, `StartupSeeder` | Add `GET /buildings` (active only, public) and consume it. |
| 3 | Medium | **Registering without a last name fails.** The form sends `lastName: ""`; `@Size(min = 2)` rejects empty strings (only `null` is skipped). **Verify** at runtime. | `RegisterPage`, `ReporterRegisterRequestDTO` | Send `undefined` when blank, or treat blank as null server-side. Same pattern applies to `StaffRegisterRequestDTO.lastName` / `phoneNumber`. |
| 4 | Medium | **`GET /issue/{id}` is not public** (the whitelist uses `/issues/**`, plural), yet `/issues/:id` is a public SPA route and the controller handles a missing principal. Anonymous visitors likely get 401/403 on the detail page. **Verify.** | `SecurityConfig`, `IssueDetailPage` | Add `/issue/{id}` (and optionally `/issue/search/**`) to the `GET` permit list. |
| 5 | Medium | **Duplicate prevention is per reporter only on the server.** Two different reporters can create duplicate issues for the same room and type; only the UI hint stops it. `findActiveMatchingIssue` exists but is unused. | `IssueService.createIssue` | Optionally return `409` with the existing issue id, or auto-convert to a vote. |
| 6 | Medium | **Duplicate `employee_id` is not pre-checked** on staff registration; the DB unique constraint will raise `DataIntegrityViolationException`, which `GlobalExceptionsHandler` does not handle (likely a 500). Same for concurrent "Me too" / username races. | `StaffAuthService.register`, `IssueService.meToo` | Check `existsByEmployeeId`; add a `DataIntegrityViolationException` -> `409` handler. |
| 7 | Medium | **Unknown reporter id returns 403, not 404**, because `ReporterNotFoundException` maps to `FORBIDDEN`. Confusing for admin endpoints. | `GlobalExceptionsHandler`, `AdminUserService` | Use 404 for admin lookups; keep 403 only for the "reporter account missing at create time" case. |
| 8 | Low | **Status history is not recorded.** `issue_status_history` exists, nothing writes it, and the README advertises it. `changed_by_id` is already modelled. | `updateIssueAsAdmin` | Write a history row per status change. |
| 9 | Low | Admin update passes the **staff id** to `toResponseWithReported`, which compares it with reporter ids; `hasReported` in the admin response can be wrong. | `IssueService.updateIssueAsAdmin` | Pass `null`. |
| 10 | Low | Changing `severity` does not recompute `sla_due_at`; the form always submits `MEDIUM`, so the SLA is effectively always 3 days at creation. | `IssueService`, `ReportIssuePage` | Recompute on severity change, or let reporters pick severity. |
| 11 | Low | `DISPATCHER` and `TECHNICIAN` exist but have no permissions or UI. `specialty` is stored and never used. `/report` is reachable in the UI by staff but the API returns 401. | `SecurityConfig`, `ProtectedRoute` | Define their capabilities or hide the roles until needed. |
| 12 | Low | Frontend `normalizeRoom` comment says "the backend will do the same", but the backend only trims and uppercases (no `ROOM` prefix or separator handling). Works only because the client normalizes first. | `utils/room.js`, `IssueService` | Share the normalization rule server-side. |
| 13 | Low | Forgot / reset password has **no UI**, and reset tokens are only logged (no email). | `LoggingResetTokenSender`, frontend | Implement an email `ResetTokenSender` (SMTP bean) and add pages. |
| 14 | Low | `main.jsx` and `App.jsx` both render `AuthProvider`. | frontend | Remove one. |
| 15 | Low | Photo picker is shown, but photos are never uploaded (`photoUrl: null`). | `ReportIssuePage` | Hide it or add upload storage. |

## Security and operations

| # | Severity | Finding | Suggested action |
| --- | --- | --- | --- |
| S1 | High | `backend/cookie1.txt` and `cookie2.txt` (curl cookie jars with `JSESSIONID`) are **tracked in git**, even though `backend/.gitignore` lists `cookie*.txt`. They are localhost dev sessions, but should not be in history. | `git rm --cached backend/cookie*.txt`; rotate nothing in production unless those ids were ever valid there. |
| S2 | Medium | CSRF is disabled. Defence relies on `SameSite=Lax` and the same-origin proxy. `POST`s from other sites are blocked by Lax, but any future same-site subdomain or cross-origin setup weakens this. | Keep `SameSite`, or enable CSRF with a token repository. |
| S3 | Medium | `Secure` is not set on the session cookie in config. **Verify** the production `Set-Cookie` header (Render terminates TLS; `server.forward-headers-strategy` is not set). | Set `server.servlet.session.cookie.secure=true` and `server.forward-headers-strategy=framework` in production. |
| S4 | Medium | The custom login does not explicitly rotate the session id (no `changeSessionId` call). **Verify** session-fixation behaviour. | Apply a `SessionFixationProtectionStrategy` or call `request.changeSessionId()` on login. |
| S5 | Medium | No rate limiting or lockout on login, register, forgot-password or reset-password. | Add per-IP / per-identifier throttling. |
| S6 | Medium | Sessions and `SessionRegistryImpl` are in memory: restart = global logout; multiple instances break revocation. The enforcement filter does one DB read per authenticated request. | Spring Session (JDBC/Redis) and a cache for `is_active` if load grows. |
| S7 | Low | Forgot-password does extra DB work only for existing accounts, so response time may reveal account existence even though the body does not. | Equalize work or queue token issuance. |
| S8 | Low | Swagger UI / Actuator exposure is unverified (the routes fall under "authenticated"). | Decide whether they should be public or admin-only. |
| S9 | Low | CORS allows only `http://localhost:5173`. Correct for the Vercel rewrite design, but any direct cross-origin client will fail. | Keep as is, or externalize allowed origins. |

## Stale or misleading files

| File | Problem |
| --- | --- |
| Root `README.md` (previous version) | Said auth was JWT, backend setup pending, and pointed at `docs/api-contract.md` (which does not exist). Replaced by the new README. |
| `backend/.env.example` | Contains `VITE_API_BASE_URL=http://localhost:8080/api/tour` from another project. Replace with the backend variables in [`setup-and-deployment.md`](setup-and-deployment.md). |
| `backend/docker-compose.yml` | Default DB password `change_me` differs from `application.yml` default `campusfix`. |
| `backend/loadtest.js` | Targets a non-existent path `/api/issues/mine`. |
| `frontend/vite.config.js` | Dev proxy target is a LAN IP (`10.240.216.204`). |
| `frontend/README.md` | Minimal; superseded by [`frontend.md`](frontend.md). |
| Migrations V4, V5, V6 | Tables with no code using them (V6 superseded by V7). |

## Testing gaps

- The only test is `CampusfixApplicationTests.contextLoads()` (needs a database).
- No unit or integration tests for auth, ban enforcement, password reset, duplicate rules or SLA escalation.
- No frontend tests.
- Suggested starting points: `@SpringBootTest` + Testcontainers (PostgreSQL) for the flows in [`security-and-workflows.md`](security-and-workflows.md), and MockMvc tests asserting the `400` / `403` / `409` JSON shapes in [`api-reference.md`](api-reference.md).

## Roadmap suggestions

1. Fix items 1 to 4 (feed visibility, building source of truth, last-name registration, public issue detail).
2. Implement email delivery for reset tokens and the forgot/reset pages.
3. Record status history; add staff-facing overdue view and notifications.
4. Add rate limiting, secure-cookie / forwarded-header configuration and CORS tightening for production.
5. Add integration tests and a CI workflow (build, lint, tests).
6. Define real behaviour for `DISPATCHER` / `TECHNICIAN` (assignment by `specialty`).
7. Load-test public reads and monitor connection-pool usage and per-request `is_active` queries.
