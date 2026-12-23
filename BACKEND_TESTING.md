# Backend Testing Guide — Task App

## Overview

The backend uses **Vitest** (`apps/backend/vitest.config.ts`) for fast unit and HTTP route tests, with a planned second tier for dedicated PostgreSQL integration tests.

---

## Test Scripts

Run from the repository root with `pnpm --filter backend <script>` (or directly inside `apps/backend`):

| Script | Command | Purpose |
|---|---|---|
| `test` | `vitest run` | Runs all co-located unit & route tests (`src/**/*.test.ts`) once |
| `test:watch` | `vitest` | Runs Vitest in interactive watch mode during development |

---

## Two Test Tiers

| Tier | Pattern | Script | DB Required | Purpose |
|---|---|---|---|---|
| **Unit & HTTP Route Tests** | `src/**/*.test.ts` | `pnpm --filter backend test` | No (services/auth/DB mocked at boundary) | Instant feedback on middleware guards, Zod validation, status codes, route wiring, and pure business logic (DTO mapping, slugs, `completedAt`, `@mentions`, time math, WS tickets, recurrence dates) |
| **DB Integration Tests** *(planned)* | `tests/integration/*.integration.test.ts` | `pnpm --filter backend test:integration` | Yes (dedicated Postgres test DB via `.env.test`) | Real Drizzle SQL, FK cascades, unique constraints, multi-tenant/IDOR isolation, transactional `reorderTask`, and concurrent `FOR UPDATE SKIP LOCKED` recurrence deduplication |

---

## App Factory Pattern (`src/app.ts`) — Planned for Route Tests

- `buildApp()` instantiates Fastify, registers CORS, `@fastify/websocket`, and all route modules **without** calling `app.listen()`.
- `src/index.ts` imports `buildApp()` and binds to `0.0.0.0:${env.PORT}`.
- Route tests call `const app = await buildApp()` and execute full HTTP requests via Fastify's `app.inject({ method, url, headers, payload })` — verifying routing, middlewares, Zod validation, status codes, and response shapes in milliseconds with no open ports.

---

## Current Unit Test Coverage

| Layer | Test File | What It Verifies |
|---|---|---|
| **Middlewares** | `apps/backend/src/middlewares/auth.middleware.test.ts` | `requireAuth` rejects missing sessions with `401` and attaches `request.user` on valid sessions |
| **Middlewares** | `apps/backend/src/middlewares/org.middleware.test.ts` | `requireOrgMember` rejects missing `request.user` with `401`, non-members with `403`, and attaches `request.member` for valid members |
| **Task Service** | `apps/backend/src/services/task/mapDbTaskToSchema.test.ts` | `mapDbTaskToSchema` maps Drizzle rows to `ITask` (`organizationId` → `orgId`) and handles nullable fields |

---

## Planned Test Roadmap

1. **Middlewares (`requireAuth`, `requireOrgMember`)** — Done
2. **Route & HTTP contract tests (`fastify.inject()`)** — `tasks.routes.ts`, `auth.routes.ts`, `organization.routes.ts`, `user.routes.ts`
3. **Service & Controller unit tests** — `createTask`, `updateTask`, `deleteTask`, `reorderTask`, `authDispatcher`, `groups` controllers
4. **Coverage & Visibility** — Add `@vitest/coverage-v8` (`pnpm test:coverage`) and `vitest --ui`
5. **DB Integration Suite & CI** — Dedicated `.env.test` Postgres database (`vitest.integration.config.ts`) and GitHub Actions CI workflow (`.github/workflows/ci.yml`)
