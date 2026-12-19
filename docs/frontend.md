# Frontend

Single-page app in `frontend/`: **React 19**, **Vite 8**, **React Router 7**, **Tailwind CSS 4** (via `@tailwindcss/vite`), **Framer Motion** (page transitions), **Lucide** icons. Plain JavaScript (JSX); no TypeScript, no state library, no test runner.

Scripts (`package.json`): `npm run dev`, `npm run build`, `npm run preview`, `npm run lint`.

## Source layout (`frontend/src/`)

```text
main.jsx              entry point (StrictMode + AuthProvider + App)
App.jsx               BrowserRouter, AuthProvider, ToastProvider, route table, page transitions
index.css / App.css   Tailwind entry and styles
api/
  client.js           fetch wrapper (base URL, credentials, error normalization)
  authApi.js          register, login, me, logout, change password
  issuesApi.js        issue endpoints + client-side duplicate check
  adminUsersApi.js    list / ban / unban reporters
  buildingsApi.js     static building list (no HTTP call)
context/
  AuthContext.jsx     user, loading, login, register, logout, isLoggedIn, isAdmin
  ToastContext.jsx    showToast({type, message})
components/           Layout, ProtectedRoute, IssueCard, IssuePhoto, StatusBadge,
                      SeverityPill, OverdueBadge, StaffUsersPanel, LegalPage
pages/                see route table below
utils/                room.js (normalizeRoom), timeAgo.js, issueText.js
data/                 legal.js (privacy / terms text), contact.js
```

## Routes

All routes render inside `<Layout />` (top / bottom navigation with Feed, Report, Me and, for admins, Staff).

| Path | Page | Guard | Purpose |
| --- | --- | --- | --- |
| `/` | `FeedPage` | public | Issue feed: area filter (All / Lab / Library / Class), status filter, sort (recent, most reported, overdue first), text search, "Open issues" and overdue counters, "Me too" button. |
| `/report` | `ReportIssuePage` | logged in | Report form with live duplicate warning. |
| `/issues/:id` | `IssueDetailPage` | none in UI | Issue detail, "Me too". Calls `GET /issue/{id}`, which the backend currently protects (see below). |
| `/me` | `MePage` | none | Profile hub. Shows login / register links when anonymous; counts and links to reports, settings, and `/staff` for admins. |
| `/me/reports` | `MyReportsPage` | logged in | Tabs via `?tab=`: `reported` (default), `confirmed`, `resolved`. Loads `/issue/mine` and `/issue/voted`. |
| `/settings` | `SettingsPage` | logged in | Change password (client check: new password at least 8 characters), then logs out and goes to `/login`. |
| `/staff` | `StaffDashboardPage` | role `ADMIN` | Issue board and user management (tabs). |
| `/login`, `/register` | `LoginPage`, `RegisterPage` | none | Auth forms. Login honours `location.state.from` to return the user. |
| `/help`, `/help/about`, `/help/contact` | `HelpPage`, `AboutPage`, `ContactPage` | none | Static content. |
| `/help/privacy`, `/help/terms` | `LegalPage` | none | Content from `data/legal.js`. |

There is no catch-all/404 route and **no forgot-password or reset-password page**, even though the API supports both.

`ProtectedRoute`: shows "Loading..." while the auth check runs, redirects anonymous users to `/login`, and redirects users whose `role` is not in `allowedRoles` to `/`.

## Authentication in the SPA

`AuthProvider` holds `{ user, loading }`:

1. On mount it calls `getCurrentUser()`: `GET /auth/me`; on `401/403` it falls back to `GET /staff/auth/me`; if that also fails, `user = null`.
2. `login({userName, password})` calls `POST /auth/login`. On `401/403` it retries `POST /staff/auth/login` with `{ email: userName, password }`. Messages containing "disabled" or "banned" are replaced with a generic "Something went wrong."
3. `register()` calls `POST /auth/register` and then logs in immediately.
4. `logout()` posts to both `/auth/logout` and `/staff/auth/logout` and clears local state.
5. The user object is `{ id, firstName, lastName, userName, role }`. Reporters get the fallback role `"STUDENT"` (the API returns no role for them); staff get the API's `role`. `isAdmin` is `role === "ADMIN"`.

Because the session is an `HttpOnly` cookie, the SPA never sees or stores a token. A banned user's next request returns `403`, and the next `/auth/me` check resets the UI to anonymous.

> `main.jsx` and `App.jsx` each wrap the tree in an `AuthProvider`. The inner one (inside the router) is the one components use; the outer is redundant and triggers an extra `/auth/me` call on load.

## API integration

`api/client.js`:

- Base URL: `import.meta.env.VITE_API_BASE_URL` (baked in at **build** time). If unset, every call throws `VITE_API_BASE_URL is not configured.`
- Sends `credentials: "include"` and sets `Content-Type: application/json` only when there is a body.
- Parses JSON when possible; on non-2xx it throws an `Error` whose `message` is `data.message || data.error` and whose `status` is the HTTP status. Network failures throw "Can't reach the server. Check your connection."

Endpoint map used by the UI:

| Function | Request |
| --- | --- |
| `getIssues()` | `GET /issue/all` |
| `getIssueById(id)` | `GET /issue/{id}` |
| `createIssue(payload)` | `POST /issue/create` (sends `buildingId`, `areaType`, `issueType`, `severity`, normalized `room`, `title`, `description`, `photoUrl`) |
| `confirmIssue(id)` | `POST /issue/{id}/metoo` |
| `getMyIssues()` / `getConfirmedIssues()` | `GET /issue/mine` / `GET /issue/voted` |
| `updateIssueAsAdmin(id, {status, severity, statusNote})` | `PATCH /admin/issue/update/{id}` |
| `searchIssues(...)` | `GET /issue/search/issues` (defined, currently unused) |
| `getAdminUsers(isActive?)`, `banUser`, `unbanUser` | `GET /admin/users`, `PATCH /admin/users/{id}/ban`, `PATCH /admin/users/{id}/unban` |
| `changePassword(...)` | `POST /auth/change-password` or `/staff/auth/change-password` (chosen by role) |

Error handling conventions: `409` on "Me too" is treated as "already reported" (success toast); `401` redirects to `/login` carrying the current location.

### Buildings are hard-coded

`api/buildingsApi.js` returns a **static array** (ids 1 to 7: ODA, LIB, ARCH, FRS, APPL, SPE, REG) and makes no request, because the only building endpoints are admin-only. The form submits these ids as `buildingId`, so they must match rows in the database. The backend's own seeder creates different buildings (SCI, LIB, ENG, ADM). Either make the database match the list or expose a public `GET /buildings` and consume it. See [known issues](known-issues.md).

## Key user flows

### Browse and "Me too"

1. `FeedPage` loads `/issue/all` once and does all filtering, searching and sorting client-side (there is no pagination).
2. Pressing **Me too** while logged out redirects to `/login` (state keeps the return path). While logged in it calls `/issue/{id}/metoo` and merges the updated issue into the list.

### Report an issue

1. User chooses building, room, issue type, area type, title and description. Room text is normalized (`"room-204"`, `"Room 204"` and `"204"` all become `"204"`) before comparison and submission.
2. A duplicate lookup runs after a 300 ms pause once building, room and type are present. A match shows the warning and **Add your voice** (navigate to `/issues/{id}`).
3. Submit sends severity `MEDIUM` and `photoUrl: null`. Success returns to `/`. The photo picker UI exists, but no upload is wired (the form never sends a photo URL).

### Staff dashboard (`/staff`, ADMIN)

- **Issues tab:** loads `/issue/all` and groups into Pending / In progress / Resolved. Selecting an issue lets the admin edit severity, status and a note, or use quick actions (start, resolve). Saves go through `PATCH /admin/issue/update/{id}`. Because `/issue/all` hides escalated issues, overdue issues do not appear here.
- **Users tab (`StaffUsersPanel`):** lists reporters with active/total counts and a ban / unban toggle (`isActive !== false` is treated as active).

### Register, login, settings

- **Register:** requires first name, username and a password of at least 8 characters matching the confirmation. Last name is optional but is sent as `""` when empty, which the backend rejects (`@Size(min = 2)`); see known issues.
- **Login:** one form for both account types (username for reporters, email for staff).
- **Settings:** change password, which signs the user out everywhere and sends them to `/login`.

## PWA

`public/manifest.json` (name, `standalone` display, theme colors, SVG icon) enables "Add to Home Screen". No service worker is included, so there is no offline support.

## Deployment (Vercel)

`frontend/vercel.json`:

```json
{
  "rewrites": [
    { "source": "/api/:path*", "destination": "https://campusfix-prqn.onrender.com/api/:path*" },
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

- `/api/*` is proxied to the Render backend, so the browser sees one origin and the session cookie is first-party.
- All other paths fall back to `index.html` (client-side routing).
- For this to work the production build should use `VITE_API_BASE_URL=/api` (set in the Vercel project settings; **not stored in the repo, verify there**).
