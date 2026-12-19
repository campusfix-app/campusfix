# Security & Key Workflows

## 1. Authentication model

CampusFix uses **Spring Security session authentication**, not JWT.

| Aspect | Implementation |
| --- | --- |
| Session | Server-side `HttpSession`, cookie `JSESSIONID` (`HttpOnly`, `SameSite=Lax`, path `/api`). Policy `IF_REQUIRED`. |
| Concurrent sessions | `maximumSessions(-1)` (unlimited) with a `SessionRegistry` bean (`SessionRegistryImpl`) so sessions can be found and expired by account. `HttpSessionEventPublisher` keeps the registry in sync when sessions end. |
| Password hashing | `BCryptPasswordEncoder` only. There is no legacy hash fallback. |
| Two account populations | `reporter_users` (authority `ROLE_REPORTER`) and `staff_users` (authority `ROLE_<role>`, e.g. `ROLE_ADMIN`). Each has its own `UserDetailsService` and `DaoAuthenticationProvider` (`reporterAuthenticationProvider`, `staffAuthenticationProvider`). |
| Login | Custom controllers call the matching provider directly, store the `SecurityContext` in the session (`HttpSessionSecurityContextRepository`) and register the session in `SessionRegistry`. Reporters log in with **username**, staff with **email**. |
| CSRF | Disabled. Mitigated by `SameSite=Lax` cookies and the same-origin Vercel rewrite; see [known issues](known-issues.md). |
| CORS | Only `http://localhost:5173`, with credentials, for `GET/POST/PUT/PATCH/DELETE/OPTIONS` and headers `Content-Type`, `X-Session-Id`, `Authorization`. |

```mermaid
sequenceDiagram
    autonumber
    participant B as Browser (SPA)
    participant API as Spring Boot /api
    participant DB as PostgreSQL
    B->>API: POST /auth/login {username, password}
    API->>DB: load reporter_users by username (lowercased)
    API->>API: BCrypt match, isEnabled() = is_active
    API->>API: save SecurityContext in HttpSession, register in SessionRegistry
    API-->>B: 200 ReporterResponse + Set-Cookie JSESSIONID
    B->>API: GET /issue/mine (Cookie)
    API->>API: ActiveAccountEnforcementFilter
    API->>DB: SELECT is_active for principal
    API-->>B: 200 data
```

### Reporter vs staff flows

| | Reporter | Staff |
| --- | --- | --- |
| Register | `POST /auth/register` (public, self-service) | `POST /staff/auth/register` (**ADMIN only**) |
| Login | `POST /auth/login` | `POST /staff/auth/login` |
| Identity | username `^[A-Za-z0-9_]+$`, 3..100 | email, `@Email` |
| Who am I | `GET /auth/me` | `GET /staff/auth/me` |
| Password flows | `/auth/{change,forgot,reset}-password` | `/staff/auth/{change,forgot,reset}-password` |
| Bootstrap | n/a | The first `ADMIN` must come from the [startup seeder](setup-and-deployment.md#startup-seeding), because registering staff requires an existing admin. |

The SPA has a single login form: it tries the reporter login first, and on `401/403` retries as staff using the same text as the email. `getCurrentUser()` likewise tries `/auth/me` and then `/staff/auth/me`.

### Authorization

| Route group | Rule |
| --- | --- |
| `/admin/**`, `POST /staff/auth/register` | `ROLE_ADMIN` |
| `GET /issue/all` | public |
| Everything else not under the public auth routes | any authenticated principal |
| Reporter-only actions (create issue, Me too, `/issue/mine`, `/issue/voted`, `/auth/me`) | enforced by the controller's `@AuthenticationPrincipal ReporterUserDetails` (staff get `401`) |

Frontend route guards (`ProtectedRoute allowedRoles={["ADMIN"]}` on `/staff`) are UX only; the backend enforces the real rule.

## 2. Immediate ban enforcement

Banning a reporter must take effect **now**, not at the next login or session timeout. Two layers cooperate:

```mermaid
sequenceDiagram
    autonumber
    participant A as Admin
    participant API as AdminUserController / AdminUserService
    participant SR as SessionRegistry
    participant U as Banned reporter (existing session)
    participant F as ActiveAccountEnforcementFilter
    participant DB as PostgreSQL
    A->>API: PATCH /admin/users/{id}/ban
    API->>DB: UPDATE reporter_users SET is_active = false
    API->>SR: SessionRevocationService.revokeSessionsForAccount(REPORTER, id)
    SR->>SR: expireNow() on every SessionInformation of that principal
    U->>F: any authenticated request
    F->>DB: findById(principal id), read is_active
    alt inactive or missing
        F->>F: clear SecurityContext, invalidate session
        F-->>U: 403 {"message":"Account is disabled"}
    else active
        F-->>U: continue to controller
    end
```

1. **Session revocation.** `AdminUserService.setReporterActiveState(id, false)` saves the flag and calls `SessionRevocationService`, which marks every registered session of that account as expired.
2. **Per-request database re-check.** `ActiveAccountEnforcementFilter` runs before `AuthorizationFilter` on every request that carries an authentication. For a `ReporterUserDetails` or `StaffUserDetails` principal it reloads the row; if the account is inactive or missing it clears the context, invalidates the session and writes a JSON `403` itself. Because this does not depend on the registry, it still works if a session was never registered.
3. **Login is blocked too.** `isEnabled()` on both `UserDetails` classes returns `is_active`, so a banned user's login attempt is rejected by the provider (an `AuthenticationException`, reported as `401`; the SPA hides the wording and shows "Something went wrong").

Unbanning only flips the flag; the user logs in again normally. Only reporters can be banned through the API; staff accounts are covered by the same filter if `is_active` is changed in the database.

Cost and limits: the filter performs one `SELECT` per authenticated request, and `SessionRegistryImpl` plus Tomcat sessions are **in memory**. See [known issues](known-issues.md) for what that implies for scaling and restarts.

## 3. Password management

All passwords are validated with `@Size(min = 8, max = 255)` for new passwords, stored as BCrypt hashes, and compared with `PasswordEncoder.matches`.

### Change password (authenticated)

`POST /auth/change-password` or `POST /staff/auth/change-password` with `{currentPassword, newPassword}`.

1. Load the account; reject a disabled account (`403`).
2. `currentPassword` must match the stored hash, otherwise `400` "Current password is incorrect".
3. `newPassword` must **differ** from the current password, otherwise `400` "New password must be different from current password".
4. Save the new hash.
5. Invalidate all unused reset tokens for the account, expire every session of the account in `SessionRegistry`, clear the context and invalidate the current session.
6. Respond `200` with "Please log in again." The SPA then logs out and redirects to `/login`.

### Forgot password (public, enumeration-safe)

```mermaid
sequenceDiagram
    autonumber
    participant U as User
    participant API as PasswordManagementService
    participant DB as password_reset_tokens
    participant S as ResetTokenSender (LoggingResetTokenSender)
    U->>API: POST /auth/forgot-password {identifier}
    API->>API: trim + lowercase identifier
    alt active account found
        API->>DB: invalidate unused tokens for account
        API->>API: raw = 32 bytes SecureRandom, Base64URL (no padding)
        API->>DB: INSERT token_hash = SHA-256(raw) hex, expires_at = now + TTL
        API->>S: sendResetToken(recipient, type, raw, expiresAt)
    else unknown or inactive
        API->>API: do nothing
    end
    API-->>U: 202 "If an account matches that identifier, ..."
```

- The response is always `202` with the same message, whether or not the account exists or is active.
- The identifier is the **username** for reporters and the **email** for staff.
- Tokens: 32 random bytes from `SecureRandom`, URL-safe Base64. Only the SHA-256 hex digest (64 chars) is stored (`token_hash`, unique). The TTL is `app.security.reset-token-ttl-minutes` (`RESET_TOKEN_TTL_MINUTES`, default **20**).
- Requesting a new token invalidates earlier unused ones (`used_at` is set).
- **Delivery is not wired to email yet.** `ResetTokenSender` is an interface; the only implementation, `LoggingResetTokenSender`, writes a log line. If `APP_MAIL_LOG_TOKEN=true` it also logs the **raw token** (development only). If `SMTP_HOST` is set but no `JavaMailSender` bean exists, it logs a warning and stays log-only.
- There is **no forgot/reset UI** in the frontend; the flow is API-only today.

### Reset password (public)

`POST /auth/reset-password` or `POST /staff/auth/reset-password` with `{token, newPassword}`.

1. Hash the submitted token (SHA-256) and look it up; it must exist, match the expected account type, be unused (`used_at IS NULL`) and not expired. Any failure returns the same `400` "Invalid or expired password reset token".
2. The account must be active (`403` otherwise) and the new password must differ from the current one (`400`).
3. Save the new hash, mark the token used, invalidate any other unused tokens for the account, and expire all of its sessions.
4. Respond `200`. The user must log in again. Tokens are single-use.

## 4. Issue workflows

### Creating an issue

```mermaid
flowchart TD
    A[POST /issue/create] --> B[escalateOverdueIssuesIfNeeded]
    B --> C{Building exists?}
    C -- no --> E404[404]
    C -- yes --> D{Building active?}
    D -- no --> E409a[409 inactive building]
    D -- yes --> F{Reporter exists?}
    F -- no --> E403[403]
    F -- yes --> G["Normalize room: trim + UPPERCASE"]
    G --> H{"Same reporter already has unresolved, non-escalated issue with same building + area + type + room?"}
    H -- yes --> E409b["409 Issue already reported"]
    H -- no --> I["Save: status PENDING, report_count 1, sla_due_at by severity"]
    I --> J[200 IssueResponse with hasReported = true]
```

SLA windows (`IssueService.calculateSlaDueDate`):

| Severity | Due after creation |
| --- | --- |
| `HIGH` | 24 hours |
| `MEDIUM` | 3 days |
| `LOW` | 7 days |
| missing | 5 days (defensive default) |

The report form currently hard-codes `severity: "MEDIUM"`; staff adjust severity later. Changing severity afterwards does **not** recalculate `sla_due_at`; admins can set `slaDueAt` explicitly.

### Duplicate detection (two layers)

1. **Frontend, advisory.** While filling the form (300 ms debounce), once building, room and issue type are set, the SPA fetches `/issue/all` and filters for the same `buildingId`, same normalized room, same `issueType` and status `PENDING` or `IN_PROGRESS`. If one matches it shows an "already reported" banner and an **Add your voice** action that opens `/issues/{id}`, where the user can press **Me too**. Because `/issue/all` hides escalated issues, overdue duplicates are not suggested.
2. **Backend, enforced.** Only prevents the *same reporter* from re-reporting an open, non-escalated issue (`409 Issue already reported`). The backend does **not** block a different reporter from creating a second issue for the same room and type. That relies on the UI nudge.

An unused repository method, `findActiveMatchingIssue`, would support cross-reporter matching on the server.

### "Me too" voting

`POST /issue/{id}/metoo` (reporter only):

1. Run the escalation sweep, load the issue (`404` if missing).
2. `409 Issue already reported` if the caller created the issue or already has a vote.
3. Insert an `issue_votes` row (unique `(issue_id, reporter_id)`), then `UPDATE issues SET report_count = report_count + 1` (atomic in SQL).
4. Return the updated `IssueResponse` (`hasReported: true`).

Voting is allowed on any existing issue, including resolved ones (no status check in the code).

### SLA escalation

- `escalateOverdueIssuesIfNeeded()` runs `UPDATE issues SET escalated = true WHERE escalated = false AND sla_due_at < now AND status NOT IN (RESOLVED)`.
- Triggered by `@Scheduled(fixedDelay = 60000)` (scheduling is enabled with `@EnableScheduling` on `CampusfixApplication`) and also at the start of issue creation and Me too.
- Overdue issues are flagged, not reassigned or notified. The SPA shows an **SLA Overdue** badge and an "Overdue first" sort.
- **Important:** `GET /issue/all` returns only `escalated = false`, so once an issue escalates it disappears from the public feed and from the staff dashboard (which loads `/issue/all`). It remains visible via `/issue/mine`, `/issue/voted`, `/issue/{id}` and `/issue/search/issues`. Confirm this is intended; see [known issues](known-issues.md).
- Admins can also set `escalated` or `slaDueAt` manually through `PATCH /admin/issue/update/{id}`.

### Issue lifecycle

```mermaid
stateDiagram-v2
    [*] --> PENDING: reporter creates
    PENDING --> IN_PROGRESS: admin updates status
    IN_PROGRESS --> RESOLVED: admin updates status
    PENDING --> RESOLVED: admin updates status
    RESOLVED --> IN_PROGRESS: admin reopens
    note right of PENDING
        escalated = true when sla_due_at passes
        while status is not RESOLVED
    end note
```

The API does not enforce transition order; any status can be set to any other by an admin.

## 5. Security checklist for operators

- Use strong, unique `SEED_ADMIN_PASSWORD`, and disable seeding (`APP_SEED_ENABLED=false`) after the first deploy.
- Keep `APP_MAIL_LOG_TOKEN=false` in production (it writes raw reset tokens to logs).
- Serve only over HTTPS and confirm the `JSESSIONID` cookie carries the `Secure` flag in production (`server.servlet.session.cookie.secure` is not set in `application.yml`; verify what the browser receives).
- Restrict CORS to the real origin if the SPA is ever called cross-origin instead of through the Vercel rewrite.
