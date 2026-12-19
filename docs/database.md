# Database Schema

PostgreSQL, managed entirely by **Flyway** (`classpath:db/migration`). Hibernate runs with `ddl-auto: validate`, so the entities must match the migrations exactly; Hibernate never changes the schema. Never edit an applied migration. Add a new `V<n>__*.sql` instead.

## Migration history

There are **11 files** (`V2.1` sits between `V2` and `V3`).

| Version | File | What it does |
| --- | --- | --- |
| V1 | `V1__create_buildings_table.sql` | `buildings` + index on `(zone, is_active)`. |
| V2 | `V2__create_staff_users_table.sql` | `staff_users` with `role` and `specialty` CHECKs. |
| V2.1 | `V2.1__create_reporter_users_table.sql` | `reporter_users` (separate table from staff). |
| V3 | `V3__create_issues_table.sql` | `issues` with CHECKs and three indexes (duplicate lookup, feed sort, partial index for the escalation job). |
| V4 | `V4__create_issue_sessions_table.sql` | `issue_sessions` (**no entity or code uses it**). |
| V5 | `V5__create_issue_status_history_table.sql` | `issue_status_history` (**no entity or code writes it**). |
| V6 | `V6__create_me_too_table.sql` | `issue_me_too` (**unused**; superseded by V7). |
| V7 | `V7__create_issue_votes.sql` | `issue_votes`, the table actually used for "Me too". |
| V8 | `V8__add_title_to_issues.sql` | Adds nullable `issues.title VARCHAR(255)`. |
| V9 | `V9__split_staff_full_name.sql` | Adds `first_name` / `last_name`, backfills from `full_name`, sets `first_name NOT NULL`, drops `full_name`. |
| V10 | `V10__create_password_reset_tokens.sql` | `password_reset_tokens` (hashed single-use tokens). |

## Entity-relationship diagram

```mermaid
erDiagram
    buildings ||--o{ issues : "building_id (RESTRICT)"
    reporter_users ||--o{ issues : "reporter_id"
    reporter_users ||--o{ issue_votes : "reporter_id (CASCADE)"
    issues ||--o{ issue_votes : "issue_id (CASCADE)"
    issues ||--o{ issue_status_history : "issue_id (CASCADE) [unused]"
    staff_users ||--o{ issue_status_history : "changed_by_id (RESTRICT) [unused]"
    issues ||--o{ issue_sessions : "issue_id (CASCADE) [unused]"
    issues ||--o{ issue_me_too : "issue_id (CASCADE) [unused]"
    reporter_users ||--o{ issue_me_too : "reporter_user_id [unused]"
    password_reset_tokens }o..|| reporter_users : "account_id when REPORTER (no FK)"
    password_reset_tokens }o..|| staff_users : "account_id when STAFF (no FK)"
```

## Tables

### `buildings`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `BIGINT` identity PK | |
| `code` | `VARCHAR(20)` NOT NULL **UNIQUE** | Uppercased by the service. |
| `name` | `VARCHAR(120)` NOT NULL | |
| `zone` | `VARCHAR(60)` | Optional grouping, e.g. "North Campus". |
| `is_active` | `BOOLEAN` NOT NULL default `TRUE` | Inactive buildings reject new issues (`409`). |
| `created_at` | `TIMESTAMPTZ` NOT NULL default `NOW()` | |
| `updated_at` | `TIMESTAMPTZ` | |

### `reporter_users`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `BIGSERIAL` PK | |
| `username` | `VARCHAR(100)` NOT NULL **UNIQUE** | Stored lowercase. App policy `^[A-Za-z0-9_]+$` (not a DB constraint). |
| `password_hash` | `VARCHAR(255)` NOT NULL | BCrypt. |
| `first_name` | `VARCHAR(225)` NOT NULL | Stored lowercased by `ReporterAuthService`. |
| `last_name` | `VARCHAR(225)` | Optional, stored lowercased. |
| `is_active` | `BOOLEAN` NOT NULL default `TRUE` | `FALSE` = banned. |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | |

### `staff_users`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `BIGINT` identity PK | |
| `employee_id` | `VARCHAR(30)` NOT NULL **UNIQUE** | |
| `first_name` | `VARCHAR(60)` NOT NULL | Added in V9. |
| `last_name` | `VARCHAR(60)` | Added in V9. |
| `email` | `VARCHAR(150)` NOT NULL **UNIQUE** | Login identifier; stored lowercase. |
| `password_hash` | `VARCHAR(255)` NOT NULL | BCrypt. |
| `phone` | `VARCHAR(25)` | Entity field is `phoneNumber`; DTO field is `phoneNumber`. |
| `role` | `VARCHAR(30)` NOT NULL | `CHECK role IN ('ADMIN','DISPATCHER','TECHNICIAN')` |
| `specialty` | `VARCHAR(50)` | `CHECK specialty IS NULL OR specialty IN ('ELECTRICAL','PLUMBING','HVAC','IT','CARPENTRY','GENERAL')` |
| `is_active` | `BOOLEAN` NOT NULL default `TRUE` | |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | |

Index: `idx_staff_users_role_active (role, is_active)`.

### `issues`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `BIGINT` identity PK | |
| `reporter_id` | `BIGINT` NOT NULL FK to `reporter_users(id)` | Creator. Never exposed in `IssueResponse`. |
| `building_id` | `BIGINT` NOT NULL FK to `buildings(id)` `ON DELETE RESTRICT` | |
| `area_type` | `VARCHAR(20)` NOT NULL | `CHECK IN ('LAB','LIBRARY','CLASS','OTHER')` |
| `issue_type` | `VARCHAR(20)` NOT NULL | `CHECK IN ('ELECTRICAL','PLUMBING','NETWORK','EQUIPMENT','FURNITURE','OTHER')` |
| `severity` | `VARCHAR(20)` NOT NULL | `CHECK IN ('LOW','MEDIUM','HIGH')` |
| `room` | `VARCHAR(80)` NOT NULL | Trimmed + uppercased on create / admin edit. |
| `title` | `VARCHAR(255)` | Nullable at DB level (V8); required by the create DTO. |
| `description` | `TEXT` NOT NULL | |
| `photo_url` | `VARCHAR(500)` | Accepted by the API; the current UI always sends `null`. |
| `status` | `VARCHAR(20)` NOT NULL default `'PENDING'` | `CHECK IN ('PENDING','IN_PROGRESS','RESOLVED')` |
| `report_count` | `INTEGER` NOT NULL default `1` | `CHECK report_count >= 1`; incremented by "Me too". |
| `validated` | `BOOLEAN` NOT NULL default `FALSE` | Admin-settable flag. |
| `escalated` | `BOOLEAN` NOT NULL default `FALSE` | Set by the SLA job or by an admin. |
| `sla_due_at` | `TIMESTAMPTZ` NOT NULL | Computed from severity at creation. |
| `status_note` | `TEXT` | Staff note. |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | |

Indexes: `idx_issues_duplicate_lookup (building_id, room, issue_type, status)`, `idx_issues_feed_sort (report_count DESC, created_at DESC)`, partial `idx_issues_escalation_job (sla_due_at) WHERE status = 'PENDING' AND escalated = FALSE`.

> The escalation query updates every non-`RESOLVED` overdue issue (including `IN_PROGRESS`), but the partial index only covers `PENDING` rows. Consider widening it if the table grows.

### `issue_votes` ("Me too")

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `BIGSERIAL` PK | |
| `issue_id` | `BIGINT` NOT NULL FK `issues(id)` `ON DELETE CASCADE` | |
| `reporter_id` | `BIGINT` NOT NULL FK `reporter_users(id)` `ON DELETE CASCADE` | Mapped to entity field `reportedId` (historical naming). |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | |

Constraint: `uq_issue_votes_issue_user UNIQUE (issue_id, reporter_id)`, which guarantees one vote per reporter per issue.

### `password_reset_tokens`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `BIGINT` identity PK | |
| `account_type` | `VARCHAR(20)` NOT NULL | `CHECK IN ('REPORTER','STAFF')` |
| `account_id` | `BIGINT` NOT NULL | Polymorphic reference; **no foreign key**. |
| `token_hash` | `VARCHAR(64)` NOT NULL **UNIQUE** | SHA-256 hex of the raw token. The raw token is never stored. |
| `expires_at` | `TIMESTAMPTZ` NOT NULL | `now + app.security.reset-token-ttl-minutes`. |
| `used_at` | `TIMESTAMPTZ` | Set when consumed or invalidated. |
| `created_at` | `TIMESTAMPTZ` NOT NULL default `NOW()` | |

Indexes on `token_hash`, `expires_at`, and `(account_type, account_id)`.

### Present in the schema but unused by the code

| Table | Observation |
| --- | --- |
| `issue_status_history` | No entity, repository or service writes it. The README's "status history" feature is not implemented yet. |
| `issue_sessions` | No references in Java code. |
| `issue_me_too` | Replaced by `issue_votes`; safe to drop in a future migration after confirming production is empty. |

## Enums (Java to DB)

| Enum | Values | DB constraint |
| --- | --- | --- |
| `AreaType` | `LAB`, `LIBRARY`, `CLASS`, `OTHER` | `chk_issues_area_type` |
| `IssueType` | `ELECTRICAL`, `PLUMBING`, `NETWORK`, `EQUIPMENT`, `FURNITURE`, `OTHER` | `chk_issues_issue_type` |
| `Severity` | `HIGH`, `MEDIUM`, `LOW` | `chk_issues_severity` |
| `IssueStatus` | `PENDING`, `IN_PROGRESS`, `RESOLVED` | `chk_issues_status`, `chk_history_*` |
| `AccountType` | `REPORTER`, `STAFF` | `chk_password_reset_account_type` |
| Staff role / specialty | plain `String` in `StaffUser` | `chk_staff_users_role`, `chk_staff_users_specialty` |

`SubmissionOutcome` (`CREATED`, `INCREMENTED`, `ALREADY_REPORTED`) exists in code but is not referenced.

## Mapping notes

- All entities extend `BaseEntity` (identity `id` + embedded `AuditMetadata` with `created_at` / `updated_at`, maintained by `@PrePersist` / `@PreUpdate`). `updated_at` is `NULL` until the first update.
- Bulk updates (`incrementReportCount`, `escalateOverdueIssues`) are JPQL `@Modifying` queries. They bypass `@PreUpdate`, so `updated_at` is **not** touched by them.
- `Issue` -> `Building` and `Issue` -> `ReporterUser` are `LAZY`; `IssueMapper` reads `building.*` while mapping, so reads of issue lists occur inside transactional services.
