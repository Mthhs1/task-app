# Pino & Structured Logging — Backend Guide

## What is Pino?

**Pino** is a high-performance Node.js logger built directly into **Fastify**. Unlike `console.log()` (which prints unstructured plain text), Pino emits **structured JSON** to `stdout` with minimal overhead:

```json
{
  "level": 30,
  "time": 1765223600000,
  "reqId": "req-1",
  "method": "GET",
  "url": "/api/tasks",
  "route": "/api/tasks",
  "statusCode": 200,
  "responseTimeMs": 4.2,
  "userId": "user-1",
  "orgId": null,
  "headers": {
    "origin": "http://localhost:3000"
  },
  "msg": "request completed"
}
```

Because every field is a JSON key, cloud log platforms (Railway, Datadog, Axiom, Better Stack, Grafana) can **filter, search, and alert** on them automatically (e.g., `statusCode >= 500` or `responseTimeMs > 500`).

---

## Why `stdout` Instead of `.txt` Log Files?

- In containerized/cloud deployments (Railway, Docker), local filesystems are **ephemeral** — files on disk are lost on every deploy or restart, and unbounded log files can exhaust disk space.
- Following the 12-Factor App model, the backend writes structured logs to `stdout`, which your terminal renders in development and your hosting provider captures and indexes in production.

---

## Architecture in This Project

### 1. Logger Configuration (`apps/backend/src/config/logger.ts`)

`buildLoggerConfig({ nodeEnv, logLevel })` configures:

- **Log Level (`LOG_LEVEL` in `apps/backend/src/env.ts`)**:
  Ordered from most verbose to least verbose:
  `trace` → `debug` → `info` *(default)* → `warn` → `error` → `fatal` → `silent`
  Setting `LOG_LEVEL=warn` suppresses `info`/`debug` logs and only outputs warnings and errors.
- **Automatic Secret Redaction (`REDACT_PATHS`)**:
  Before any log line is written, Pino masks sensitive paths with `"[REDACTED]"`:
  - `req.headers.authorization`
  - `req.headers.cookie`
  - `res.headers["set-cookie"]`
  - `headers.authorization`
  - `headers.cookie`
  - `*.password`
  - `*.token`
- **Development vs. Production Formatting**:
  - **`NODE_ENV=development`**: Uses `pino-pretty` transport for colorized, human-readable terminal logs.
  - **`NODE_ENV=production` / `test`**: Disables `pino-pretty` and outputs raw JSON directly to `stdout`.

### 2. Per-Request Lifecycle Hooks (`apps/backend/src/plugins/requestLogger.ts`)

In `apps/backend/src/index.ts`, Fastify is initialized with `disableRequestLogging: true` to replace the noisy default two-line request logs with `registerRequestLogger(app)`, which registers three hooks:

1. **`onSend`**
   - Adds the `x-request-id` response header with Fastify's `request.id` (also exposed via CORS `exposedHeaders: ["Set-Cookie", "X-Request-Id"]`).
   - Allows copying `x-request-id` from Chrome DevTools → Network tab to locate the exact matching backend log line.

2. **`onError`**
   - Logs unhandled route errors at `error` level with `reqId`, `method`, `url`, `route`, `statusCode`, `userId`, `orgId`, and `{ name, message }`.

3. **`onResponse`**
   - Emits a single structured summary per completed request containing:
     - `reqId`, `method`, `url`, and `route` (matched route pattern, e.g. `/api/groups/:groupId/tasks`)
     - `statusCode` and `responseTimeMs`
     - `userId` and `orgId` (populated by `requireAuth` and `requireOrgMember`)
     - `headers` filtered through `pickSafeHeaders` (allowlist only: `origin`, `referer`, `user-agent`, `content-type`, `x-forwarded-for`)
   - Selects log level based on HTTP status code:
     - `2xx` / `3xx` → `info` (`"request completed"`)
     - `4xx` → `warn` (`"request client error"`)
     - `5xx` → `error` (`"request failed"`)

---

## Logging Inside Controllers & Routes

Use `request.log` instead of `console.log` inside Fastify handlers so Pino automatically attaches the request's `reqId`:

```ts
// Always pass the structured context object first, then the message string:
request.log.info({ taskId: task.id, orgId: groupId }, "task created");
request.log.warn({ taskId }, "task not found");
request.log.error({ err, taskId }, "failed to reorder task");
```

---

## Unit Tests

Logger configuration, header allowlisting, `x-request-id` injection, and `2xx`/`4xx`/`5xx` log level routing are verified in `apps/backend/src/plugins/requestLogger.test.ts`.
