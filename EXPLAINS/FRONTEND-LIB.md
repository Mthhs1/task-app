# Frontend `lib/` & HTTP API Client Architecture

This guide explains the structure and design of `apps/frontend/lib/`, with a deep dive into `apps/frontend/lib/api/` — the typed HTTP layer responsible for all frontend-to-backend communication.

> **Note:** Real-time WebSocket communication (`apps/frontend/lib/ws.ts`) is documented separately in [EXPLAINS/WB.md](./WB.md).

---

## 1. Directory Overview

`apps/frontend/lib/` holds shared frontend infrastructure and pure utility modules:

```text
apps/frontend/lib/
├── api/                 # Typed HTTP client & domain endpoint modules (deep dive below)
│   ├── client.ts        # Core fetch wrapper, timeout, cookies, HTTP verb helpers
│   ├── errors.ts        # ApiError class & backend error message extraction
│   ├── index.ts         # Barrel export for the entire API layer
│   ├── tasks.ts         # Org-scoped & personal task CRUD + Kanban reorder
│   ├── groups.ts        # User groups listing & creation
│   ├── comments.ts      # Task comments CRUD
│   ├── milestones.ts    # Org milestone CRUD
│   ├── notifications.ts # User notifications & read-state mutations
│   ├── tags.ts          # Org tag CRUD
│   ├── time.ts          # Task time entries & org time stats
│   └── user.ts          # Current user profile mutations (username)
├── auth-client.ts       # better-auth client configured for the Fastify backend
├── constants.ts         # Centralized pt-BR labels, Tailwind badge configs, sort weights
├── format.ts            # Pure date, duration, and relative-time formatters (pt-BR)
├── mock-tasks.ts        # Static mock ITask[] data for local UI development
├── utils.ts             # Tailwind class merging helper (cn)
└── ws.ts                # WebSocket singleton client (see EXPLAINS/WB.md)
```

---

## 2. Deep Dive: `apps/frontend/lib/api/`

### Direct Communication with Fastify (Not Proxied via Next.js)

Requests made through `lib/api/` do **not** go through Next.js API routes. Instead, `client.ts` calls the Fastify backend directly using the browser/Node `fetch` API:

```ts
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
```

- **Development:** Defaults to `http://localhost:3001` (the local Fastify server).
- **Production:** Controlled by the `NEXT_PUBLIC_API_URL` environment variable.
- **Authentication:** Every request sets `credentials: "include"` so the browser automatically attaches the `better-auth` session cookie on cross-origin requests.
- **SSR / Server Components:** Methods that can be called from Server Components (such as `taskApi.listPersonal` and `taskApi.getPersonal`) accept an optional `headers` object so the caller can manually forward incoming request cookies to Fastify.

### Information Flow

```text
Component / Zustand Store
        │
        ▼
Domain API Module (e.g. taskApi.createOrg)
        │  typed path + body + query (@meu-projeto/types)
        ▼
HTTP Verb Helper (apiGet / apiPost / apiPatch / apiDelete)
        │  serializes query string or JSON body
        ▼
Core request<T>() in client.ts
        │  sets AbortController (15s), headers, credentials: "include"
        ▼
Fastify Backend (NEXT_PUBLIC_API_URL)
        │
        ├── 2xx / 204 ──► { data: T, error: null }
        ├── 4xx / 5xx ──► { data: null, error: ApiError(status, body) }
        └── Network / Timeout ──► { data: null, error: ApiError(0, message) }
```

---

### Core Request Engine (`lib/api/client.ts`)

`client.ts` is the only file in the API layer that calls `fetch()`. Centralizing it guarantees consistent timeout, header, cookie, and error behavior across every endpoint.

#### 1. `ApiResult<T>` — Discriminated Union Return Type

```ts
export type ApiResult<T> =
  | { data: T; error: null }
  | { data: null; error: ApiError };
```

Instead of throwing exceptions on failed HTTP requests, every API function returns an `ApiResult<T>` tuple. This design:
- **Prevents uncaught promise rejections** in UI components and stores.
- **Forces explicit error handling** at every call site.
- **Enables TypeScript narrowing:**

```ts
const result = await taskApi.getOrg(groupId, taskId);

if (result.error) {
  // TypeScript knows result.error is ApiError and result.data is null
  console.error(result.error.status, result.error.message);
  return;
}

// TypeScript knows result.data is ITask
setTask(result.data);
```

#### 2. Timeout Protection (`AbortController`)

`REQUEST_TIMEOUT_MS` is set to `15000` ms (15 seconds). Before calling `fetch()`, `request()` creates an `AbortController` and schedules `controller.abort()` via `setTimeout`:
- If the request finishes in time, `clearTimeout(timer)` cancels the timer.
- If the request hangs past 15s, `fetch()` rejects with a `DOMException` whose `name` is `"AbortError"`.
- The `catch` block always clears the timer so no dangling timers remain.

#### 3. Conditional `Content-Type` Header

```ts
const hasBody = options.body !== undefined && options.body !== null;
if (hasBody) {
  headers["Content-Type"] = "application/json";
}
```

`Content-Type: application/json` is only attached when the request actually carries a body. This is important for Fastify, which returns `400 Bad Request` (`FST_ERR_CTP_EMPTY_JSON_BODY`) if a request declares `Content-Type: application/json` with an empty body (e.g., on `GET` or `DELETE`).

#### 4. Response & Error Handling Paths

| Case | Behavior |
|---|---|
| **`!res.ok` (4xx / 5xx)** | Attempts `res.json().catch(() => null)` so non-JSON responses (like an HTML 502 page from a reverse proxy) do not crash parsing. Returns `{ data: null, error: new ApiError(res.status, body) }`. |
| **`204 No Content`** | Skips `res.json()` (since there is no body, common for `DELETE`) and returns `{ data: null as T, error: null }`. |
| **Other `2xx`** | Parses JSON and returns `{ data, error: null }`. |
| **Timeout (`AbortError`)** | Returns `{ data: null, error: new ApiError(0, "Request timed out") }`. |
| **Network Failure** | Returns `{ data: null, error: new ApiError(0, message) }`. Using `status = 0` lets callers distinguish "could not reach server" (`0`) from "server returned an HTTP error" (`4xx`/`5xx`). |

#### 5. HTTP Verb Helpers

Thin, typed wrappers over `request<T>()`:

- **`apiGet<T>(path, options?)`**: Encodes `options.query` with `URLSearchParams` and appends `?key=value` to `path`; forwards optional `headers`.
- **`apiPost<T, TBody>(path, body)`**: Serializes `body` with `JSON.stringify` and sends `POST`.
- **`apiPatch<T, TBody>(path, body)`**: Serializes `body` with `JSON.stringify` and sends `PATCH` for partial updates.
- **`apiDelete<T>(path)`**: Sends `DELETE` with no body.

---

### Error Normalization (`lib/api/errors.ts`)

`ApiError` extends the native `Error` class and preserves two extra properties:
- **`status: number`**: HTTP status code (`400`, `401`, `404`, `500`, etc.) or `0` for network/timeout failures.
- **`body: unknown`**: The raw parsed response body for advanced inspection when needed.

When constructed, `ApiError` calls `extractErrorMessage(body)` to produce a human-readable `.message` (e.g., `API Error: 400 — Title must have at least 3 characters`):

| Backend Body Format | Example | Extracted Detail |
|---|---|---|
| Plain string | `"Task not found"` | Returned as-is |
| Standard Fastify error | `{ message: "Unauthorized" }` | `body.message` |
| Zod `flattenError` payload | `{ errors: { title: ["Too short"] } }` | `JSON.stringify(body.errors)` |
| Unknown / `null` | `null` or HTML proxy error | Falls back to `API Error: <status>` |

---

### Domain API Modules & Barrel Export (`lib/api/index.ts`)

All modules import shared request/response types from `@meu-projeto/types` so frontend and backend stay type-safe against the same contracts. `index.ts` re-exports `ApiError`, `ApiResult`, the verb helpers, and every domain API object.

| Module | Export | Scope | Endpoints Covered |
|---|---|---|---|
| `tasks.ts` | `taskApi` | Org & Personal | **Org** (`/api/groups/:groupId/tasks`): `listOrg`, `getOrg`, `createOrg`, `updateOrg`, `deleteOrg`, `reorderOrg`. **Personal** (`/api/tasks`): `listPersonal`, `getPersonal`, `createPersonal`, `updatePersonal`, `deletePersonal`, `reorderPersonal`. |
| `groups.ts` | `groupApi` | Authenticated user | `getMyGroups` (`GET /api/groups/my`), `createGroup` (`POST /api/groups`). |
| `comments.ts` | `commentApi` | Org + Task / Global ID | `list` & `create` (`/api/groups/:groupId/tasks/:taskId/comments`; backend parses `@mentions`), `delete` (`DELETE /api/comments/:commentId`). |
| `milestones.ts` | `milestoneApi` | Org | `list`, `create`, `update`, `delete` under `/api/groups/:groupId/milestones`. Deleting a milestone unlinks it from tasks without deleting the tasks. |
| `tags.ts` | `tagApi` | Org | `list`, `create`, `delete` under `/api/groups/:groupId/tags`. Deleting a tag cascades its `task_tags` associations. |
| `time.ts` | `timeApi` | Org + Task / Org | `list` & `create` (`/api/groups/:groupId/tasks/:taskId/time`), `delete` (`/api/groups/:groupId/time/:entryId`), `stats` (`/api/groups/:groupId/time-stats`). |
| `notifications.ts` | `notificationApi` | Authenticated user | `list` (`GET /api/notifications`), `markRead` (`PATCH /api/notifications/:id/read`), `markAllRead` (`PATCH /api/notifications/read-all`). |
| `user.ts` | `userApi` | Authenticated user | `updateUsername` (`PATCH /api/user/username`). |

---

## 3. Other Modules in `apps/frontend/lib/`

### `auth-client.ts`
Creates and exports the `better-auth` client (`authClient`) with the `organizationClient()` plugin enabled, pointing directly to `NEXT_PUBLIC_API_URL` (default `http://localhost:3001`). Used for login, signup, session checks, and organization management.

### `constants.ts`
Centralizes UI presentation metadata keyed by shared enum types from `@meu-projeto/types` so components never hardcode labels or colors:
- **`PRIORITY_CONFIG`**: Maps `Priority` (`low`, `medium`, `high`, `urgent`) to `{ label, color, bg }` (`pt-BR` labels + Tailwind classes).
- **`STATUS_CONFIG`**: Maps `TaskStatus` (`todo`, `in_progress`, `done`, `archived`) to `{ label, color, bg }` for Kanban headers and badges.
- **`FREQUENCY_CONFIG`**: Maps `RecurrenceFrequency` (`daily`, `weekly`, `monthly`, `yearly`) to `pt-BR` labels.
- **`PRIORITY_ORDER`**: Numeric sort weights (`urgent: 0` → `low: 3`) for sorting task lists by urgency.

### `format.ts`
Pure, presentation-only formatting helpers using the `pt-BR` locale:
- **`formatDuration(minutes)`**: Breaks a minute count into compact non-zero units (`90` → `"1h 30m"`, `1500` → `"1d 1h"`, `-60` → `"-1h"`, `0`/`null` → `"0m"`).
- **`formatDate(date)`**: Normalizes `Date | string | null` and formats with `toLocaleDateString("pt-BR")` (e.g., `"02 de jul. de 2026"`).
- **`formatRelativeTime(date)`**: Uses `Intl.RelativeTimeFormat("pt-BR", { numeric: "auto" })` to produce strings like `"há 2 dias"` or `"daqui a 3 horas"`. Each unit (`day`, `hour`, `minute`, `second`) is computed **independently** from raw `diffMs` rather than cascading rounded smaller units, preventing rounding drift at unit boundaries.
- **`formatTimeRemaining(estimateMinutes, loggedMinutes)`**: Returns `""` when no estimate exists, `"Tempo esgotado"` when `remaining <= 0`, or `"<duration> restantes"`.

### `utils.ts`
Exports `cn(...inputs: ClassValue[])`, which combines `clsx` (conditional class lists) with `tailwind-merge` (resolving conflicting Tailwind utility classes cleanly).

### `mock-tasks.ts`
Exports `MOCK_TASKS: ITask[]`, a small array of sample tasks used for UI prototyping and fallback testing.
