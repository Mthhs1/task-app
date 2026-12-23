# Overall Implementation Plan — Task App

## Overview

Real-time multi-user task management application supporting both **personal workspaces** and **organizations (groups)** for families and teams, with subtasks, tags, milestones, time tracking, recurring tasks, comments with `@mentions`, live notifications, and real-time WebSocket synchronization. Backend and frontend are developed incrementally, interleaved per feature.

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | Next.js 16.2.9, React 19.2.4, Tailwind CSS v4, Shadcn UI (`@base-ui/react`), Context-scoped Zustand, `@dnd-kit`, `date-fns` (custom Week/Day calendar), `next-themes`, `sonner` |
| Backend | Fastify 5, Drizzle ORM 0.45 + `drizzle-kit`, `postgres.js`, `better-auth` (email/password + Google OAuth + organization plugin), `@fastify/websocket` (`ws`) |
| Shared | `@meu-projeto/types` (Zod v4 schemas + inferred TS types) |
| Database | PostgreSQL (Supabase / Neon) |
| Real-time | WebSockets via `@fastify/websocket` with single-use ticket auth (`POST /api/ws-ticket`) |
| Testing | Vitest + `@vitest/coverage-v8` across all workspaces (`@testing-library/react` + `jsdom` on frontend, Fastify `app.inject()` + optional real-Postgres DB integration tier on backend), orchestrated via Turborepo (`pnpm test`, `pnpm test:coverage`) |

---

## Key Architectural Decisions

1. **Canonical URL Structure** (replaces mixed `(app)/[groupId]` and `dashboard/[groupId]` paths):
   - Public: `/`, `/login`, `/signup`
   - Onboarding: `/setup-username`
   - Personal workspace: `/dashboard` (overview), `/dashboard/tasks`, `/dashboard/tasks/[taskId]`
   - Group workspaces: `/dashboard/groups` (directory & creation), `/dashboard/groups/[groupId]/tasks`, `/dashboard/groups/[groupId]/tasks/[taskId]`, `/dashboard/groups/[groupId]/milestones`, `/dashboard/groups/[groupId]/time-stats`, `/dashboard/groups/[groupId]/settings`
2. **Personal vs. Organization Scope**:
   - **Both Personal & Org**: Tasks CRUD, Subtasks, Time Tracking, Recurring Tasks, Kanban, Calendar, Real-time sync.
   - **Org-Scoped**: Tags, Milestones, Assignees, Comments, `@mentions`, Member Invitations.
3. **Single Source of Truth for Contracts**: `@meu-projeto/types` and Drizzle schemas must match field names and enum values exactly (UUIDs for app entities, `text` IDs for `better-auth` tables, `completionWindowMinutes`, `startedAt`/`endedAt`, `notifications.title`/`message` + `readAt`).
4. **Hardened WebSocket Auth**: Never pass long-lived session tokens in query strings. Clients request a 30s single-use opaque ticket via cookie-authenticated `POST /api/ws-ticket`, then connect to `GET /ws?ticket=<ticket>`. Server re-validates org membership on every `switch_org` event.
5. **Custom Calendar Over `react-big-calendar`**: Build a lightweight Week/Day calendar grid with `date-fns` (already installed) + Tailwind/Shadcn to avoid React 19 peer-dependency overrides and styling mismatches.
6. **Concurrency-Safe Recurring Tasks**: Generate overdue occurrences inside a DB transaction using `SELECT ... FOR UPDATE SKIP LOCKED`, a unique constraint on `(recurrence_rule_id, occurrence_date)`, and a catch-up cap.
7. **Continuous Unit Testing (Vitest Everywhere)**:
   - Backend uses a `buildApp()` factory (`src/app.ts`) so Fastify `app.inject()` can test full HTTP pipelines (`route -> middleware -> Zod -> controller -> service`) in milliseconds without opening a network port.
   - Fast unit tests (`*.test.ts`) run via `pnpm test` on every step; real-PostgreSQL integration tests (`*.integration.test.ts`) run via `pnpm test:integration` against a dedicated test DB (`.env.test`).
   - Frontend tests focus strictly on logic-heavy modules (`lib/*`, `store/*`, `hooks/*`) — never Shadcn UI primitives (`components/ui/*`).
8. **Frontend Rule**: Never modify Shadcn UI primitives under `apps/frontend/components/ui/*`.

---

## Backend Directory Structure

```
apps/backend/
  vitest.config.ts              # Vitest config (unit + coverage) (Step 8.5)
  vitest.integration.config.ts  # Vitest config for real-Postgres integration tests (Step 8.5)
  tests/
    integration/                # DB integration & IDOR isolation tests (*.integration.test.ts)
  src/
    app.ts                      # buildApp() Fastify factory (testable via app.inject()) (Step 8.5)
    index.ts                    # Server entry point: calls buildApp().listen()
    env.ts                      # Zod-validated env config
    db/
      client.ts                   # postgres.js + drizzle instance (schema + relations)
      schema/
        auth.ts                   # better-auth tables (users + username, session, account, verification)
        organization.ts           # better-auth org tables (organization, member, invitation)
        tasks.ts                  # tasks, recurrence_rules, tags, task_tags, milestones
        collaboration.ts          # comments, mentions, time_entries, notifications
        index.ts                  # re-export schemas + relations
      relations.ts                # Drizzle relations() with explicit relationName disambiguation
      migrations/                 # SQL migrations generated by drizzle-kit
    auth/
      auth.ts                     # better-auth instance (drizzle adapter + org plugin + Google OAuth)
      session.ts                  # getSession(headers) helper
    middlewares/
      auth.middleware.ts          # requireAuth — validates session, decorates request.user
      org.middleware.ts           # requireOrgMember / requireOrgAdmin — validates :groupId membership/role
    controllers/
      auth.controller.ts          # auth dispatcher + session/logout/callback handling
      user.controller.ts          # username update + profile helpers (Step 8.5)
      groups.controller.ts        # list/create groups, members, invite-by-username
      tasks.controller.ts         # org + personal task CRUD & reorder
      recurrence.controller.ts    # set/update/delete recurrence rules (Step 15)
      tags.controller.ts          # org tags CRUD (Step 11)
      milestones.controller.ts    # org milestones CRUD (Step 12)
      time.controller.ts          # org + personal time entries & org stats (Step 13)
      comments.controller.ts      # comments CRUD + mentions (Step 14)
      notifications.controller.ts # list/mark-read notifications (Step 14)
      ws.controller.ts            # POST /api/ws-ticket issuer (Step 9)
    routes/
      auth.routes.ts              # /api/auth, /api/auth/session, /api/auth/callback/*
      user.routes.ts              # /api/user/*
      organization.routes.ts      # /api/groups/*
      tasks.routes.ts             # /api/tasks/* and /api/groups/:groupId/tasks/*
      tags.routes.ts              # /api/groups/:groupId/tags/* (Step 11)
      milestones.routes.ts        # /api/groups/:groupId/milestones/* (Step 12)
      time.routes.ts              # time tracking routes (Step 13)
      comments.routes.ts          # comments routes (Step 14)
      notifications.routes.ts     # /api/notifications/* (Step 14)
      ws.routes.ts                # POST /api/ws-ticket + GET /ws (Step 9)
    services/
      task.service.ts             # task CRUD, subtask queries, tag filter, transactional reorder
      group.service.ts            # group queries (aggregated counts), creation, invitations (Step 8.5)
      ws.service.ts               # single-use ticket store, client tracking, broadcastToOrg/User (Step 9)
      tag.service.ts              # Step 11
      milestone.service.ts        # Step 12
      time.service.ts             # Step 13
      comment.service.ts          # Step 14
      notification.service.ts     # Step 14
      recurrence.service.ts       # Step 15
    ws/
      ws.ts                       # WebSocket upgrade, ticket validation, heartbeat, switch_org (Step 9)
```

---

## Frontend Directory Structure

```
apps/frontend/
  app/
    page.tsx                                    # Public landing page
    layout.tsx                                  # Root layout (ThemeProvider + Providers)
    error.tsx                                   # Global error boundary (Step 18)
    (auth)/
      login/page.tsx
      signup/page.tsx
    setup-username/page.tsx                     # Post-OAuth username onboarding
    api/auth/...                                # Next.js auth route proxies
    dashboard/
      layout.tsx                                # Auth shell (Sidebar + unified Header + WS sync)
      page.tsx                                  # Personal dashboard overview
      tasks/
        page.tsx                                # Personal task board (list / kanban / calendar)
        [taskId]/
          page.tsx                              # Full personal task detail
          task-detail-content.tsx
      groups/
        page.tsx                                # Groups directory + create group
        [groupId]/
          layout.tsx                            # Org context provider + WS switch_org (Step 8.5)
          tasks/
            page.tsx                            # Group task board (Step 8.5)
            [taskId]/page.tsx                   # Group task detail (Step 8.5)
          milestones/page.tsx                   # Group milestones (Step 12)
          time-stats/page.tsx                   # Group time stats (Step 13)
          settings/page.tsx                     # Members, invite-by-username, tags (Step 8.5 / 11)
  middleware.ts                                 # Route protection
  hooks/
    use-task-board.ts
  lib/
    auth-client.ts
    api.ts
    ws.ts
    format.ts
    constants.ts
    mention.ts                                  # Step 14
  store/
    auth-store.tsx                              # Context-scoped Zustand auth store
    tasks-store.tsx                             # Context-scoped Zustand tasks store
    org-store.tsx                               # Context-scoped active org + memberships (Step 8.5)
  components/
    providers.tsx                               # AuthProvider + OrgProvider + TasksProvider + ThemeProvider + Toaster
    auth-form.tsx
    landing-header.tsx
    dashboard-sidebar.tsx
    dashboard-header.tsx                        # Unified top header (mobile sheet, title, group switcher, theme, notifications, user menu)
    group-switcher.tsx                          # Step 8.5
    user-menu.tsx
    notification-badge.tsx
    groups/
      create-group-dialog.tsx
      group-task-create-dialog.tsx
      invite-by-username.tsx
    notifications/
      notification-dropdown.tsx                 # Step 14
    tasks/
      task-board.tsx                            # Step 16 (List / Kanban / Calendar tabs)
      task-list.tsx
      task-card.tsx
      task-dialog.tsx                           # Quick preview dialog
      task-create-dialog.tsx
      task-shared.tsx
      task-filters.tsx                          # Step 11
      subtask-list.tsx                          # Step 10
      subtask-add.tsx                           # Step 10
      tag-picker.tsx                            # Step 11
      time-entry-dialog.tsx                     # Step 13
      time-remaining.tsx                        # Step 13
      time-entries-list.tsx                     # Step 13
      comment-thread.tsx                        # Step 14
      comment-input.tsx                         # Step 14
      comment-item.tsx                          # Step 14
      recurrence-dialog.tsx                     # Step 15
      task-kanban.tsx                           # Step 16
      kanban-column.tsx                         # Step 16
      task-calendar.tsx                         # Step 17
      calendar-event.tsx                        # Step 17
    milestones/
      milestone-card.tsx                        # Step 12
      milestone-dialog.tsx                      # Step 12
    settings/
      tag-manager.tsx                           # Step 11
```

---

## Additional Shadcn Components Still Needed

*(Already installed: `alert-dialog`, `avatar`, `badge`, `button`, `calendar`, `card`, `checkbox`, `command`, `dialog`, `dropdown-menu`, `field`, `input-group`, `input`, `label`, `popover`, `scroll-area`, `select`, `separator`, `sheet`, `skeleton`, `sonner`, `tabs`, `textarea`, `tooltip`.)*

| Component | Step | Purpose |
|---|---|---|
| `progress` | 12 | Milestone completion and time budget progress bars |
| `switch` | 15 | Recurrence toggle, notification preferences |

---

## Implementation Progress & Steps

Status legend: `[x]` Completed | `[~]` Partially done / WIP | `[ ]` Planned

### `[x]` Step 1: Shared Types Package (`packages/types`)
- Implemented Zod v4 schemas + inferred TypeScript types for tasks, recurrence, tags, milestones, time entries, comments, mentions, notifications, WebSocket events, auth, username, and groups in `packages/types/src/index.ts`.
- *Note:* Minor field/type mismatches with Drizzle schemas are reconciled in **Step 8.5**.

### `[x]` Step 2: Backend Foundation (Env + DB Schema + Migrations)
- Implemented `src/env.ts`, `drizzle.config.ts`, `src/db/client.ts`, `src/db/schema/{auth,organization,tasks,collaboration,index}.ts`, `src/db/relations.ts`, and initial SQL migrations (`0000`–`0002`).

### `[x]` Step 3: Backend Auth (`better-auth` + Middlewares)
- Implemented `src/auth/auth.ts` (Drizzle adapter, organization plugin, Google OAuth, `user.username`), `src/auth/session.ts`, `src/middlewares/auth.middleware.ts`, `src/middlewares/org.middleware.ts`, `src/routes/auth.routes.ts`, and `src/controllers/auth.controller.ts`.

### `[x]` Step 4: Frontend Auth (Login/Signup + Username Onboarding + Route Protection)
- Implemented `app/(auth)/login`, `app/(auth)/signup`, `app/setup-username`, `middleware.ts`, `lib/auth-client.ts`, `components/auth-form.tsx`, and `components/providers.tsx`.

### `[~]` Step 5: Landing Page + Dashboard Shell + Auth Store
- **Done:** `app/page.tsx`, `components/landing-header.tsx`, `app/dashboard/layout.tsx`, `components/dashboard-sidebar.tsx`, `components/dashboard-header.tsx`, `components/user-menu.tsx`, `components/notification-badge.tsx`, Context-scoped `store/auth-store.tsx`.
- **Remaining (completed in Step 8.5):** Hydrate `fetchSession()` on mount, merge duplicate `DashboardHeader` + `PageHeader`, remove dead nav links, add `org-store.tsx` and `group-switcher.tsx`.

### `[~]` Step 6: Backend Tasks Core (CRUD + Subtasks)
- **Done:** Org and personal CRUD + reorder in `task.service.ts`, `tasks.controller.ts`, `tasks.routes.ts`.
- **Remaining (fixed in Step 8.5):** Fix IDOR on `GET /api/tasks/:taskId`, add missing `GET /api/groups/:groupId/tasks/:taskId`, fix `completedAt` clearing bug, eliminate N+1 count queries, and wire `tagId` filtering.

### `[x]` Step 7: Frontend API Client + WebSocket Client + Task Store
- Implemented `lib/api.ts`, `lib/ws.ts`, `lib/format.ts`, `lib/constants.ts`, and Context-scoped `store/tasks-store.tsx`.

### `[~]` Step 8: Frontend Task List View + Groups WIP
- **Done:** Personal task board (`dashboard/page.tsx`, `dashboard/tasks/page.tsx`), quick-preview `TaskDialog`, `TaskCreateDialog`, full detail page (`dashboard/tasks/[taskId]/page.tsx`), `useTaskBoard` hook.
- **WIP (completed in Step 8.5):** `dashboard/groups/page.tsx`, `create-group-dialog.tsx`, `group-task-create-dialog.tsx`, `invite-by-username.tsx`, `groups.controller.ts`.

---

### `[ ]` Step 8.5: Stabilization, Security Fixes, Contract Alignment & Testing Foundation *(Immediate Prerequisite)*

**Goal:** Eliminate security vulnerabilities, fix the broken frontend typecheck, align Drizzle ↔ `@meu-projeto/types`, complete the Group workspace foundation, and establish Vitest across the monorepo so every bug fix and future feature is continuously verified.

**Testing foundation (Monorepo-wide):**
1. Add Vitest + `@vitest/coverage-v8` across `packages/types`, `apps/backend`, and `apps/frontend` (`jsdom` + `@testing-library/react`), plus `test` and `test:coverage` tasks in root `package.json` and `turbo.json`.
2. Extract `buildApp()` into `apps/backend/src/app.ts` (keeping `src/index.ts` as the thin `listen()` entrypoint) so backend routes can be tested end-to-end via Fastify's `app.inject()`.
3. Write the initial unit & regression test suite:
   - **`packages/types`:** Zod validation, defaults, date coercion, and `wsMessageSchema` tests.
   - **`apps/backend`:** Middleware unit tests (`requireAuth`, `requireOrgMember`, `requireOrgRole`), HTTP route tests via `app.inject()` (covering `400/401/403/404/201/204` responses, IDOR protection on `GET /api/tasks/:taskId`, new `GET /api/groups/:groupId/tasks/:taskId`, `PATCH /api/user/username`, and `POST /api/groups/:groupId/invite-by-username`), plus unit tests for `completedAt` partial-update transitions and slug generation.
   - **`apps/frontend`:** Unit tests for `lib/api.ts` (timeout, `204`, `ApiError`), `lib/format.ts`, `store/tasks-store.tsx` (optimistic CRUD + rollback), and `hooks/use-task-board.ts`.

**Backend fixes:**
1. **Fix IDOR on task read:** Scope `GET /api/tasks/:taskId` to `userId` (personal tasks only); add `GET /api/groups/:groupId/tasks/:taskId` behind `[requireAuth, requireOrgMember]` scoped to `organizationId`.
2. **Harden group & user routes:**
   - Replace inline session checks in `organization.routes.ts` and `user.routes.ts` with `requireAuth`.
   - Protect `POST /api/groups/:groupId/invite-by-username` with `[requireAuth, requireOrgMember]` + role check (`owner`/`admin`) and validate body with `inviteByUsernameSchema`.
   - Validate `PATCH /api/user/username` with `updateUsernameSchema`, remove `console.log("oi")`, and return `{ user: { id, username } }` matching `api.ts`.
   - Create groups via `better-auth`'s organization API (or a DB transaction assigning role `"owner"`) inside a dedicated `group.service.ts`.
   - Add `GET /api/groups/:groupId/members` behind `[requireAuth, requireOrgMember]`.
3. **Fix task service bugs & N+1 queries:**
   - Fix `completedAt` update logic: only clear `completedAt` when `validated.status !== undefined && validated.status !== "done"`.
   - Replace `for`-loop `COUNT(*)` queries in `task.service.ts` and `groups.controller.ts` with batched `GROUP BY` SQL queries.
   - Add explicit `relationName` to `userRelations.createdTasks` and `userRelations.assignedTasks` in `src/db/relations.ts`.
4. **Contract & DB alignment (migration `0003`):**
   - Align `packages/types/src/index.ts` ↔ Drizzle:
     - `recurrenceSchema`: `completionWindowMinutes` (matching DB).
     - `timeEntrySchema`: `startedAt`, `endedAt` (matching DB).
     - `notifications` table + `notificationSchema`: add `title` (`text`), `message` (`text`), keep `organizationId`, `taskId`, `commentId`, `readAt` (nullable timestamp) consistently in both DB and Zod.
     - `wsMessageSchema`: make `orgId` nullable (`z.string().nullable()`) so personal tasks can sync via `broadcastToUser`.
   - Add DB indexes: `tasks(organization_id, status, parent_id)`, `tasks(user_id, status, parent_id)`, `tasks(parent_id)`, `member(organization_id, user_id)`, `notifications(user_id, read_at)`.

**Frontend fixes:**
1. Fix TS error in `group-task-create-dialog.tsx` (`onValueChange={(v) => v && setValue("groupId", v)}`) and remove the `setGroupId` + `addTask` race condition by calling `taskApi.createOrg` directly or letting the store handle target group explicitly.
2. Wire `onTaskClick` in `dashboard/groups/page.tsx` to open `TaskDialog` (with group-aware detail link).
3. Hydrate `useAuthStore.fetchSession()` inside `AuthProvider` (or `DashboardLayout`) so `UserMenu` shows real user info after reload.
4. Consolidate `DashboardHeader` + `PageHeader` into a single top header; remove dead nav links (`/dashboard/calendar`, `/dashboard/settings`, `/help`) until their routes exist.
5. Build `store/org-store.tsx`, `components/group-switcher.tsx`, and scaffold `/dashboard/groups/[groupId]/{layout,tasks/page,tasks/[taskId]/page,settings/page}.tsx`.
6. Update `InviteByUsername` to call `groupApi.inviteByUsername` via `lib/api.ts` (instead of relative `fetch`) and mount it in `/dashboard/groups/[groupId]/settings/page.tsx`.
7. Remove hardcoded `timeLogged = 45` and placeholder author `"Usuário"` from `task-detail-content.tsx` (show actual author metadata returned by backend or omit until Step 13).

**Verify:** `pnpm test`, `pnpm --filter backend exec tsc --noEmit`, `pnpm --filter frontend exec tsc --noEmit`, and `pnpm --filter frontend lint` all pass; IDOR test returns 404/403; personal and group tasks full CRUD works cleanly.

---

### `[ ]` Step 9: Backend + Frontend Hardened WebSocket Realtime

**Backend:**
- Register `@fastify/websocket` in `src/app.ts`.
- `src/services/ws.service.ts` — single-use 30s ticket map (`createTicket(userId)` / `consumeTicket(ticket)`), client tracking `Map<WebSocket, { userId, activeOrgId, orgIds }>`, `broadcastToOrg(orgId, event)`, `broadcastToUser(userId, event)`, heartbeat ping/pong.
- `src/controllers/ws.controller.ts` + `src/routes/ws.routes.ts` — `POST /api/ws-ticket` (`requireAuth`) and `GET /ws?ticket=<ticket>`.
- `src/ws/ws.ts` — validate & consume ticket on connect; on `{ event: "switch_org", orgId }`, verify membership in `member` table before updating `activeOrgId`.
- Wire `task.service.ts` mutations to `broadcastToOrg` (for org tasks) and `broadcastToUser` (for personal tasks).

**Frontend:**
- Update `src/lib/ws.ts` to request a fresh ticket via `apiPost("/api/ws-ticket", {})` before each connect/reconnect and connect to `${WS_URL}/ws?ticket=...`.
- Wire `wsClient.connect()` and `initWsSync(tasksStore)` in the authenticated dashboard shell; call `wsClient.disconnect()` on logout.
- Update `tasks-store.tsx` `reconcileWs` to handle both org events (`orgId === activeGroupId`) and personal events (`orgId === null && activeGroupId === null`), plus toast notifications for remote updates.

**Tests:**
- Backend: unit tests for `ws.service.ts` (ticket TTL expiration, single-use consumption, `broadcastToOrg` / `broadcastToUser` routing, unauthorized `switch_org` rejection) and `POST /api/ws-ticket` auth check.
- Frontend: unit tests for `lib/ws.ts` (exponential backoff, intentional close vs. reconnect, Zod frame filtering, `switchOrg` replay) and `tasks-store.tsx` `reconcileWs` (org vs. personal scoping, deduplication).

**Verify:** `pnpm test` passes; two browser windows sync task create/update/delete in real time for both group and personal workspaces; unauthorized `switch_org` is rejected.

---

### `[ ]` Step 10: Subtask Nesting UI *(Prioritized — Backend `parentId` Already Exists)*

**Backend:**
- Add `getSubtasks(taskId)` and include subtask counts (`subtasksTotal`, `subtasksCompleted`) in `listTasks` via a single SQL aggregate.
- Ensure subtask creation inherits parent's `organizationId` / `userId` and rejects cross-org parent references.

**Frontend:**
- `src/components/tasks/subtask-list.tsx` — nested checklist with indentation and toggle status.
- `src/components/tasks/subtask-add.tsx` — inline quick-add subtask input.
- Update `task-card.tsx` (subtask progress badge + expand/collapse) and `[taskId]/page.tsx` (full subtask management).

**Tests:**
- Backend: unit tests for subtask scoping inheritance, cross-org parent rejection, and subtask progress count aggregation.

**Verify:** `pnpm test` passes; create parent task → add nested subtasks → toggle completion → progress count updates in real time.

---

### `[ ]` Step 11: Backend + Frontend Tags

**Backend:**
- `src/services/tag.service.ts`, `src/controllers/tags.controller.ts`, `src/routes/tags.routes.ts`:
  - `POST /api/groups/:groupId/tags`
  - `GET /api/groups/:groupId/tags`
  - `PATCH /api/groups/:groupId/tags/:tagId`
  - `DELETE /api/groups/:groupId/tags/:tagId`
- Support `tagIds?: string[]` on org task create/update and implement `tagId` filtering in `task.service.ts`.

**Frontend:**
- `src/components/tasks/tag-picker.tsx` — multi-select tag picker on org task dialogs.
- `src/components/tasks/task-filters.tsx` — status, priority, assignee, tag, milestone, and search filters.
- `src/components/settings/tag-manager.tsx` — mounted in `/dashboard/groups/[groupId]/settings`.

**Tests:**
- Backend: route & service unit tests for org-scoped tag CRUD, cross-org tag attachment rejection, and `tagId` task filtering.

**Verify:** `pnpm test` passes; create tag → attach to org task → filter board by tag → edit/delete tag.

---

### `[ ]` Step 12: Backend + Frontend Milestones

**Backend:**
- `src/services/milestone.service.ts`, `src/controllers/milestones.controller.ts`, `src/routes/milestones.routes.ts`:
  - `POST /api/groups/:groupId/milestones`
  - `GET /api/groups/:groupId/milestones` (includes SQL-aggregated `totalTasks` and `completedTasks`)
  - `PATCH /api/groups/:groupId/milestones/:id`
  - `DELETE /api/groups/:groupId/milestones/:id`

**Frontend:**
- Install Shadcn `progress`.
- `app/dashboard/groups/[groupId]/milestones/page.tsx`
- `src/components/milestones/milestone-card.tsx`, `src/components/milestones/milestone-dialog.tsx`
- Add milestone selector to org task form and milestone badge to `task-card.tsx`.

**Tests:**
- Backend: route & service unit tests for milestone CRUD, org scoping, and completion percentage calculation (including 0-task milestones).

**Verify:** `pnpm test` passes; create milestone → link tasks → verify progress bar updates as tasks complete → mark milestone completed.

---

### `[ ]` Step 13: Backend + Frontend Time Tracking

**Backend:**
- `src/services/time.service.ts`, `src/controllers/time.controller.ts`, `src/routes/time.routes.ts`:
  - Org: `POST/GET /api/groups/:groupId/tasks/:taskId/time`, `DELETE /api/groups/:groupId/time/:entryId`, `GET /api/groups/:groupId/time-stats`
  - Personal: `POST/GET /api/tasks/:taskId/time`, `DELETE /api/time/:entryId`
- Return `loggedMinutes` aggregate on task detail responses.

**Frontend:**
- `src/components/tasks/time-entry-dialog.tsx`, `src/components/tasks/time-remaining.tsx`, `src/components/tasks/time-entries-list.tsx`
- `app/dashboard/groups/[groupId]/time-stats/page.tsx`
- Wire real logged time into `task-detail-content.tsx` and `task-card.tsx`.

**Tests:**
- Backend: unit tests for duration calculation, delete authorization (author/admin vs. other member), remaining-time math, and `time-stats` aggregation.
- Frontend: unit tests for `formatTimeRemaining` (under budget, exact, over budget).

**Verify:** `pnpm test` passes; set estimate → log entries → remaining time updates accurately → delete entry → inspect org time stats.

---

### `[ ]` Step 14: Backend + Frontend Comments, `@mentions` & Notifications

**Backend:**
- `src/services/comment.service.ts` — CRUD, parse `@username`, verify mentioned users are members of `:groupId`, insert `mentions` + `notifications` inside a transaction, broadcast `comment:created` to org and `notification:new` to each mentioned user.
- `src/services/notification.service.ts` — list unread/recent, mark read, mark all read.
- `src/controllers/comments.controller.ts`, `src/controllers/notifications.controller.ts`, `src/routes/comments.routes.ts`, `src/routes/notifications.routes.ts`.

**Frontend:**
- `src/lib/mention.ts` — `parseMentions(text)` helper.
- `src/components/tasks/comment-thread.tsx`, `comment-input.tsx` (with org member `@` autocomplete), `comment-item.tsx`.
- `src/components/notifications/notification-dropdown.tsx` + live WS subscription in `notification-badge.tsx`.

**Tests:**
- Backend: unit tests for `@mention` extraction, filtering out non-members and self-mentions, delete comment authorization, and notification mark-read / mark-all-read ownership checks.
- Frontend: unit tests for `lib/mention.ts` edge cases (duplicates, punctuation, emails vs. `@username`).

**Verify:** `pnpm test` passes; post comment with `@member` → mentioned member receives live unread badge + dropdown item → click marks read and navigates to task.

---

### `[ ]` Step 15: Backend + Frontend Recurring Tasks (Concurrency-Safe)

**Schema migration:**
- Add `recurrenceRuleId` (nullable FK → `recurrence_rules.id`, `onDelete: "set null"`), `occurrenceDate` (nullable timestamp), and a unique index on `(recurrence_rule_id, occurrence_date)` to `tasks`.

**Backend:**
- `src/services/recurrence.service.ts` — `generateOverdueRecurrences(scope)` runs inside a DB transaction using `SELECT ... FOR UPDATE SKIP LOCKED`, enforces a catch-up cap (e.g., max 10 occurrences per read or advance to latest), and inserts idempotently via `ON CONFLICT DO NOTHING`.
- `src/controllers/recurrence.controller.ts` + routes on both `/api/groups/:groupId/tasks/:taskId/recurrence` and `/api/tasks/:taskId/recurrence`.

**Frontend:**
- Install Shadcn `switch`.
- `src/components/tasks/recurrence-dialog.tsx` (frequency, interval, `daysOfWeek`, `dayOfMonth`, `completionWindowMinutes`, `endDate`).
- Recurrence badge on `task-card.tsx` and toggle section on task forms.

**Tests:**
- Backend (unit): pure date-math tests for `calculateNextDueAt` across `daily`, `weekly` (`daysOfWeek`), `monthly` (`dayOfMonth` incl. Feb 28/29/31 clamping), `yearly`, `endDate` cutoff, and catch-up cap.
- Backend (integration): concurrent `generateOverdueRecurrences` test verifying zero duplicate instances under parallel reads.

**Verify:** `pnpm test` passes; configure recurring rule → simulate overdue `nextDueAt` → concurrent `GET /tasks` calls produce exactly one new instance with `dueDate = nextDueAt + completionWindowMinutes`.

---

### `[ ]` Step 16: Frontend Kanban View

**Backend:**
- Upgrade `reorderTask` in `task.service.ts` to optionally accept a new `status` (cross-column move), reindex positions inside a single DB transaction, and broadcast `task:updated`.

**Frontend:**
- `src/components/tasks/task-board.tsx` — shared List / Kanban / Calendar view shell using `<Tabs>`.
- `src/components/tasks/task-kanban.tsx`, `src/components/tasks/kanban-column.tsx` using `@dnd-kit/core` + `@dnd-kit/sortable`.
- Optimistic drag-and-drop with rollback on error + WS sync.

**Tests:**
- Backend: unit & integration tests for cross-column status transition, `completedAt` update on drag to/from `done`, and position reindexing.
- Frontend: unit tests for Kanban column grouping and optimistic drag rollback on API error.

**Verify:** `pnpm test` passes; drag task across columns and within a column → order and status persist on reload and sync across windows.

---

### `[ ]` Step 17: Frontend Calendar View (Week + Day)

**Frontend:**
- `src/components/tasks/task-calendar.tsx` — custom responsive Week (7-day) and Day time-slot grid built with `date-fns` + Tailwind/Shadcn (no `react-big-calendar` dependency).
- `src/components/tasks/calendar-event.tsx` — priority-colored event pill; click opens `TaskDialog`.
- Add Calendar tab to `task-board.tsx` (and optionally a dedicated `/dashboard/calendar` aggregate view across personal + org tasks).

**Tests:**
- Frontend: unit tests for week/day date-range calculation and task-to-day/time-slot bucketing (including tasks without `dueDate` and timezone boundaries).

**Verify:** `pnpm test` passes; tasks with `dueDate` appear on the right day/time in Week and Day views; navigation between weeks/days works; clicking an event opens quick preview.

---

### `[ ]` Step 18: Final Polish, Full DB Integration Suite, CI & Deployment Hardening

**Full DB Integration Suite & CI:**
- Expand `apps/backend/tests/integration/*.integration.test.ts` (run via `pnpm test:integration` against `.env.test`) to verify end-to-end multi-tenant isolation (IDOR regression suite across tasks, groups, tags, milestones, time, comments, notifications) and FK cascades.
- Enforce Vitest coverage summary (`pnpm test:coverage`) to spot remaining untested code paths.
- Add `.github/workflows/ci.yml` running `tsc --noEmit`, `lint`, and `pnpm test` on every push and PR.

**UX & Performance:**
- Wire `ThemeProvider` (`next-themes`) in `app/layout.tsx` + dark mode toggle in header.
- Sync view mode (`list | kanban | calendar`) and active filters to URL `searchParams`.
- Add `app/error.tsx` error boundary and skeleton states across all views.
- Optimize `middleware.ts` to avoid a blocking backend HTTP fetch on every navigation (cache/cookie flag for username completion or check in `DashboardLayout` RSC).
- Standardize UI & API messages to a single consistent language.

**Security & Quality Audits:**
- Replace `NODE_TLS_REJECT_UNAUTHORIZED=0` and `ssl: { rejectUnauthorized: false }` with proper CA certificate verification for Supabase/Neon.
- Apply `vercel-react-best-practices`, `web-design-guidelines`, and `vercel-composition-patterns` audits.

**Verify:** `pnpm test`, `pnpm test:integration`, `pnpm test:coverage`, `tsc --noEmit`, and `eslint` all pass with zero errors; dark mode and deep-linking work; Lighthouse accessibility/performance checks pass.

---

## Execution Rules

1. Execute and fully verify each step before moving to the next.
2. Keep backend and frontend interleaved per feature.
3. After every step (starting from Step 8.5), ship unit tests for all new/modified logic and run `tsc --noEmit`, `eslint`, and `pnpm test`.
4. Commit after each verified step.
5. Never modify Shadcn UI files under `apps/frontend/components/ui/*`.
