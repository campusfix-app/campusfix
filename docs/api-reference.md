# Backend API Reference

- **Context path:** `/api` (`server.servlet.context-path`). All paths below include it.
- **Local base URL:** `http://localhost:8080/api`
- **Production:** the SPA calls `/api/...` on the Vercel origin, which Vercel rewrites to the Render service.
- **Auth:** server-side session cookie `JSESSIONID` (`HttpOnly`, `SameSite=Lax`, path `/api`). Send requests with `credentials: "include"` (browser) or a cookie jar (`curl -c/-b`). There is no `Authorization` header or JWT. CSRF protection is disabled.
- **Content type:** JSON (`Content-Type: application/json`).
- **OpenAPI:** springdoc is on the classpath (default `/api/swagger-ui/index.html`, `/api/v3/api-docs`). `SecurityConfig` does not whitelist them, so they likely require a logged-in session. **Verify at runtime.**

## Access summary

Rules from `SecurityConfig`, evaluated in order:

| Matcher | Rule |
| --- | --- |
| `OPTIONS /**` | public |
| `/auth/register`, `/auth/login`, `/auth/logout`, `/auth/forgot-password`, `/auth/reset-password` | public |
| `/staff/auth/login`, `/staff/auth/logout`, `/staff/auth/forgot-password`, `/staff/auth/reset-password` | public |
| `/staff/auth/register` | `hasRole("ADMIN")` |
| `/admin/**` | `hasRole("ADMIN")` |
| `GET /issues`, `/issues/**`, `/issue/all` (and `/api/...` duplicates of the same) | public |
| anything else | authenticated (any role) |

Consequences worth knowing:

- Only `GET /issue/all` is public among the real issue endpoints. `GET /issue/{id}` and `GET /issue/search/issues` fall under "authenticated" even though the controller tolerates a missing principal (the whitelist uses the plural `/issues/**`, which no controller serves).
- Endpoints that take `@AuthenticationPrincipal ReporterUserDetails` return `401` when called by a logged-in **staff** user, because the principal type does not match.
- No endpoint has per-role checks other than `ADMIN` for `/admin/**` and staff registration. `DISPATCHER` and `TECHNICIAN` are treated like any other authenticated staff user.

## Error contract

`GlobalExceptionsHandler` (`@RestControllerAdvice`) returns this shape:

```json
{
  "timestamp": "2026-01-15T09:30:00.123456Z",
  "status": 409,
  "error": "Conflict",
  "message": "Issue already reported"
}
```

Validation failures add an `errors` map of `field -> message` (multiple messages for one field are joined with `; `):

```json
{
  "timestamp": "2026-01-15T09:30:00.123456Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "errors": {
    "username": "Username can only contain letters, numbers, and underscores",
    "password": "Password must be between 8 and 255 characters"
  }
}
```

Disabled account (from `ActiveAccountEnforcementFilter`, same shape, `timestamp` as an ISO string):

```json
{ "timestamp": "...", "status": 403, "error": "Forbidden", "message": "Account is disabled" }
```

| Status | Raised by | Typical cause |
| --- | --- | --- |
| **400** | `MethodArgumentNotValidException`, `ConstraintViolationException`, `MethodArgumentTypeMismatchException` (message `Invalid request parameter`), `HttpMessageNotReadableException` (`Malformed request body`), `IllegalArgumentException`, `InvalidPasswordException`, `InvalidResetTokenException` | Bean validation, bad enum or JSON, wrong current password, reused password, invalid/expired reset token. |
| **401** | `BadCredentialsException` / `UsernameNotFoundException` (message `Invalid username or password`), other `AuthenticationException`, manual `401` in controllers | Wrong credentials, disabled account at login (Spring's message), staff session on a reporter-only endpoint. |
| **403** | `AccountDisabledException`, `ReporterNotFoundException`, `AccountExpiredException`, `AccessDeniedException`, the enforcement filter | Banned/disabled account, non-admin on `/admin/**`. Note `ReporterNotFoundException` is mapped to **403**, not 404. |
| **404** | `BuildingNotFoundException`, `IssueNotFoundException` | Unknown building or issue id. |
| **409** | `DuplicateIssueException`, `UsernameAlreadyExists`, `InactiveBuildingException`, `ResponseStatusException(CONFLICT)` | Duplicate report / vote, username or email taken, inactive building, duplicate building code, building still referenced. |

Behaviours that **need runtime verification** because they are produced outside the controller advice:

- **Unauthenticated access to a protected route.** No `authenticationEntryPoint`, form login or HTTP Basic is configured, so Spring Security's default (`Http403ForbiddenEntryPoint`) most likely answers **403** with an empty body, not 401. The frontend treats both 401 and 403 as "not logged in".
- **`ResponseStatusException`** (used for building conflicts and invalid staff role/specialty) is not handled by the advice, so the body is Spring Boot's default error JSON, which may omit `message`.
- **Non-admin on `/admin/**`** is rejected by Spring Security's access-denied handling, so the body is not guaranteed to match the contract above.

---

## Reporter authentication: `ReporterAuthController` (`/api/auth`)

| Method | Path | Auth | Success | Notes |
| --- | --- | --- | --- | --- |
| POST | `/auth/register` | public | `201` `ReporterResponse` | Does **not** log in. `409` if the username exists. |
| POST | `/auth/login` | public | `200` `ReporterResponse` + `Set-Cookie: JSESSIONID` | Registers the session in `SessionRegistry`. |
| GET | `/auth/me` | reporter session | `200` `ReporterResponse` | `401` when no reporter principal (including staff sessions). |
| POST | `/auth/logout` | public | `204` | Clears context, invalidates the session. |
| POST | `/auth/change-password` | reporter session | `200` `{message}` | Revokes all of the account's sessions. |
| POST | `/auth/forgot-password` | public | `202` `{message}` | Always `202` (enumeration-safe). Identifier = **username**. |
| POST | `/auth/reset-password` | public | `200` `{message}` | Consumes a single-use token. |

### Staff authentication: `StaffAuthController` (`/api/staff/auth`)

| Method | Path | Auth | Success | Notes |
| --- | --- | --- | --- | --- |
| POST | `/staff/auth/register` | `ADMIN` | `201` `StaffResponse` | `409` if email exists. Duplicate `employeeId` is not pre-checked (see known issues). |
| POST | `/staff/auth/login` | public | `200` `StaffResponse` + cookie | Identifier = **email**. |
| GET | `/staff/auth/me` | staff session | `200` `StaffResponse` | `401` for non-staff principals. |
| POST | `/staff/auth/logout` | public | `204` | |
| POST | `/staff/auth/change-password` | staff session | `200` `{message}` | |
| POST | `/staff/auth/forgot-password` | public | `202` `{message}` | Identifier = **email**. |
| POST | `/staff/auth/reset-password` | public | `200` `{message}` | |

### Request DTOs

**`ReporterRegisterRequestDTO`** (`POST /auth/register`)

| Field | Required | Rule |
| --- | --- | --- |
| `username` | yes | `@Size 3..100`, `@Pattern ^[A-Za-z0-9_]+$` (letters, digits, underscore; no spaces or other symbols). Lowercased before storage. |
| `password` | yes | `@Size 8..255` |
| `firstName` | yes | `@Size 2..225` |
| `lastName` | no | `@Size 2..225`. An **empty string fails** (`@Size` only skips `null`). |

**`ReporterLoginRequestDTO`**: `username` (3..100, same regex), `password` (1..255), both required.

**`StaffRegisterRequestDTO`**

| Field | Required | Rule |
| --- | --- | --- |
| `employeeId` | yes | `@Size 2..30` |
| `firstName` | yes | `@Size 2..60` |
| `lastName` | no | `@Size 2..60` |
| `email` | yes | `@Email`, `@Size 5..150` |
| `password` | yes | `@Size 8..255` |
| `phoneNumber` | no | `@Size 7..25` (column `phone`) |
| `role` | yes | regex `^(?i)(ADMIN\|DISPATCHER\|TECHNICIAN)$` (case-insensitive; stored uppercase) |
| `specialty` | no | regex `^(?i)(ELECTRICAL\|PLUMBING\|HVAC\|IT\|CARPENTRY\|GENERAL)$` |

**`StaffLoginRequestDTO`**: `email` (`@Email`, 5..150), `password` (1..255).

**`ChangePasswordRequest`**: `currentPassword` (required, 1..255), `newPassword` (required, 8..255).

**`ForgotPasswordRequest`**: `identifier` (required, 3..150).

**`ResetPasswordRequest`**: `token` (required, 16..256), `newPassword` (required, 8..255).

### Response DTOs

```jsonc
// ReporterResponseDTO
{ "id": 7, "username": "jdoe_01", "firstName": "john", "lastName": "doe", "isActive": true }

// StaffResponseDTO
{ "id": 1, "employeeId": "ADMIN-001", "email": "admin@campus.test",
  "firstName": "System", "lastName": "Admin", "role": "ADMIN", "specialty": null, "isActive": true }
```

Password endpoints return `{ "message": "..." }`:

| Endpoint | Message |
| --- | --- |
| change-password | `Password changed successfully. Please log in again.` |
| forgot-password | `If an account matches that identifier, password reset instructions have been sent.` |
| reset-password | `Password has been reset successfully.` |

---

## Issues: `IssueController` (`/api/issue`)

| Method | Path | Auth | Success | Description |
| --- | --- | --- | --- | --- |
| POST | `/issue/create` | reporter | `200` `IssueResponse` | Create an issue (status `PENDING`, SLA computed). |
| GET | `/issue/all` | **public** | `200` `IssueResponse[]` | All issues with `escalated = false`. `hasReported` is reporter-aware when logged in. |
| GET | `/issue/{id}` | authenticated (see access summary) | `200` `IssueResponse` | `404` if unknown. |
| GET | `/issue/search/issues?buildingId=&status=&q=` | authenticated | `200` `IssueResponse[]` | Filters are optional; `q` does a case-insensitive substring match on title and description. Includes escalated issues. `hasReported` is always `false`. The frontend does not currently call it. |
| POST | `/issue/{id}/metoo` | reporter | `200` `IssueResponse` | One vote per reporter; `409` if own issue or already voted. |
| GET | `/issue/mine` | reporter | `200` `IssueResponse[]` | Issues the caller created (newest first, includes escalated). |
| GET | `/issue/voted` | reporter | `200` `IssueResponse[]` | Issues the caller voted on (newest first). |

### `CreateIssueRequest`

| Field | Required | Rule |
| --- | --- | --- |
| `buildingId` | yes | `@NotNull @Positive`; building must exist (`404`) and be active (`409`). |
| `areaType` | yes | `LAB`, `LIBRARY`, `CLASS`, `OTHER` (`@EnumSubset`) |
| `issueType` | yes | `ELECTRICAL`, `PLUMBING`, `NETWORK`, `EQUIPMENT`, `FURNITURE`, `OTHER` |
| `severity` | yes | `LOW`, `MEDIUM`, `HIGH` |
| `room` | yes | `@Size 1..80`; trimmed and uppercased server-side |
| `title` | yes | `@Size 3..255` |
| `description` | yes | `@Size 5..5000` |
| `photoUrl` | no | `@Size max 500` |

`@EnumSubset(anyOf = {...})` is a custom constraint (`validation/EnumSubset`) that restricts an enum field to a named subset; `null` passes (use `@NotNull` for required). An unknown enum string fails earlier as `400 Malformed request body`.

### `IssueResponse`

```json
{
  "id": 42,
  "buildingId": 2,
  "buildingCode": "LIB",
  "buildingName": "Main Library",
  "areaType": "LIBRARY",
  "issueType": "NETWORK",
  "severity": "MEDIUM",
  "room": "204",
  "description": "Wi-Fi drops every few minutes.",
  "photoUrl": null,
  "status": "PENDING",
  "reportCount": 3,
  "validated": false,
  "escalated": false,
  "slaDueAt": "2026-01-18T09:30:00Z",
  "statusNote": null,
  "createdAt": "2026-01-15T09:30:00Z",
  "updatedAt": null,
  "title": "Wi-Fi unstable",
  "hasReported": true
}
```

The reporter's identity is intentionally not part of the response. `hasReported` is `true` when the caller created the issue or has voted on it.

---

## Admin: buildings, reporters, issue updates (all `ADMIN` only)

### `AdminBuildingController` (`/api/admin/buildings`)

| Method | Path | Description |
| --- | --- | --- |
| GET | `/admin/buildings?isActive=&zone=` | List, optional filters (`zone` is case-insensitive). |
| GET | `/admin/buildings/{id}` | One building (`404`). |
| POST | `/admin/buildings` | Create, `201`. Code uppercased; `409` if the code exists. |
| PUT | `/admin/buildings/{id}` | Partial update (null fields are ignored; a blank `zone` clears it). `409` if the new code is taken. |
| PATCH | `/admin/buildings/{id}/state?isActive=true\|false` | Activate / deactivate. |
| DELETE | `/admin/buildings/{id}` | `204`; `409` if issues reference it ("set isActive=false instead"). |

`AdminCreateBuildingRequest`: `code` (required, 2..20), `name` (required, 2..120), `zone` (optional, 2..60), `isActive` (optional, default `true`). `AdminUpdateBuildingRequest`: same fields, all optional.

`BuildingResponse`: `id, code, name, zone, isActive, createdAt, updatedAt`.

> There is **no public buildings endpoint**. See [`frontend.md`](frontend.md) for how the SPA gets its building list.

### `AdminUserController` (`/api/admin/users`): reporter accounts only

| Method | Path | Description |
| --- | --- | --- |
| GET | `/admin/users?isActive=` | List reporters. |
| GET | `/admin/users/{id}` | One reporter (unknown id gives **403**, see error table). |
| PATCH | `/admin/users/{id}/ban` | Sets `is_active = false` and expires the user's sessions immediately. |
| PATCH | `/admin/users/{id}/unban` | Sets `is_active = true`. |

`ReporterUserResponse`: `id, username, firstName, lastName, isActive, createdAt, updatedAt`. There is no API to ban or list staff accounts.

### `AdminIssueActionController` (`/api/admin/issue`)

| Method | Path | Description |
| --- | --- | --- |
| PATCH | `/admin/issue/update/{issueId}` | Partial update of an issue; returns `IssueResponse`. |

`AdminUpdateIssueRequest` (every field optional, `null` = leave unchanged):

| Field | Rule |
| --- | --- |
| `status` | `PENDING`, `IN_PROGRESS`, `RESOLVED` |
| `statusNote` | `@Size max 2000`; blank string clears the note |
| `severity` | `LOW`, `MEDIUM`, `HIGH` (does **not** recompute `slaDueAt`) |
| `validated`, `escalated` | booleans |
| `slaDueAt` | ISO-8601 instant |
| `title` | `@Size 3..255` |
| `description` | `@Size 5..5000` |
| `room` | `@Size 1..80`, uppercased |

The staff dashboard only sends `status`, `severity` and `statusNote`. The update is not recorded in `issue_status_history`.
