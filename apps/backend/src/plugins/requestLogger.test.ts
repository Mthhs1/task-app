import { describe, it, expect, vi } from "vitest";
import Fastify from "fastify";
import { registerRequestLogger, pickSafeHeaders } from "./requestLogger.js";
import { buildLoggerConfig, REDACT_PATHS } from "../config/logger.js";

describe("buildLoggerConfig", () => {
  it("enables pino-pretty transport in development and sets redact paths", () => {
    const config = buildLoggerConfig({ nodeEnv: "development", logLevel: "debug" });

    expect(config.level).toBe("debug");
    expect(config.redact).toEqual({ paths: REDACT_PATHS, censor: "[REDACTED]" });
    expect(config.transport).toBeDefined();
  });

  it("omits pino-pretty transport in production and test", () => {
    const prodConfig = buildLoggerConfig({ nodeEnv: "production", logLevel: "info" });
    const testConfig = buildLoggerConfig({ nodeEnv: "test", logLevel: "silent" });

    expect(prodConfig.transport).toBeUndefined();
    expect(testConfig.transport).toBeUndefined();
  });
});

describe("pickSafeHeaders", () => {
  it("keeps only allowlisted headers and strips sensitive auth headers", () => {
    const result = pickSafeHeaders({
      origin: "http://localhost:3000",
      "user-agent": "vitest",
      "content-type": "application/json",
      cookie: "better-auth.session_token=secret",
      authorization: "Bearer top-secret",
    });

    expect(result).toEqual({
      origin: "http://localhost:3000",
      "user-agent": "vitest",
      "content-type": "application/json",
    });
    expect(result).not.toHaveProperty("cookie");
    expect(result).not.toHaveProperty("authorization");
  });
});

describe("registerRequestLogger", () => {
  it("sets x-request-id header and logs structured info on 2xx responses", async () => {
    const app = Fastify({ logger: false, disableRequestLogging: true });
    registerRequestLogger(app);

    const infoSpy = vi.fn();
    app.addHook("onRequest", async (request) => {
      (request as any).user = { id: "user-42" };
      request.log.info = infoSpy;
    });

    app.get("/api/groups/:groupId/ping", async () => ({ ok: true }));

    const res = await app.inject({
      method: "GET",
      url: "/api/groups/org-7/ping",
      headers: {
        origin: "http://localhost:3000",
        cookie: "secret=123",
      },
    });

    expect(res.statusCode).toBe(200);
    expect(res.headers["x-request-id"]).toBeTruthy();
    expect(infoSpy).toHaveBeenCalledTimes(1);

    const [logPayload, logMessage] = infoSpy.mock.calls[0];
    expect(logMessage).toBe("request completed");
    expect(logPayload).toMatchObject({
      method: "GET",
      url: "/api/groups/org-7/ping",
      route: "/api/groups/:groupId/ping",
      statusCode: 200,
      userId: "user-42",
      orgId: "org-7",
      headers: {
        origin: "http://localhost:3000",
      },
    });
    expect(logPayload.headers).not.toHaveProperty("cookie");

    await app.close();
  });

  it("logs warn on 4xx responses", async () => {
    const app = Fastify({ logger: false, disableRequestLogging: true });
    registerRequestLogger(app);

    const warnSpy = vi.fn();
    app.addHook("onRequest", async (request) => {
      request.log.warn = warnSpy;
    });

    const res = await app.inject({ method: "GET", url: "/api/does-not-exist" });

    expect(res.statusCode).toBe(404);
    expect(res.headers["x-request-id"]).toBeTruthy();
    expect(warnSpy).toHaveBeenCalledTimes(1);
    expect(warnSpy.mock.calls[0][0]).toMatchObject({
      method: "GET",
      url: "/api/does-not-exist",
      statusCode: 404,
    });

    await app.close();
  });

  it("logs error on 5xx responses", async () => {
    const app = Fastify({ logger: false, disableRequestLogging: true });
    registerRequestLogger(app);

    const errorSpy = vi.fn();
    app.addHook("onRequest", async (request) => {
      request.log.error = errorSpy;
    });

    app.get("/api/boom", async () => {
      throw new Error("boom");
    });

    const res = await app.inject({ method: "GET", url: "/api/boom" });

    expect(res.statusCode).toBe(500);
    expect(res.headers["x-request-id"]).toBeTruthy();
    expect(errorSpy).toHaveBeenCalled();

    await app.close();
  });
});
