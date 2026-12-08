import { type FastifyInstance, type FastifyRequest } from "fastify";

const SAFE_HEADERS = [
  "origin",
  "referer",
  "user-agent",
  "content-type",
  "x-forwarded-for",
] as const;

export function pickSafeHeaders(
  headers: FastifyRequest["headers"],
): Record<string, string | string[]> {
  const picked: Record<string, string | string[]> = {};
  for (const key of SAFE_HEADERS) {
    const value = headers[key];
    if (value !== undefined) {
      picked[key] = value;
    }
  }
  return picked;
}

export function registerRequestLogger(app: FastifyInstance) {
  app.addHook("onSend", async (request, reply, payload) => {
    reply.header("x-request-id", request.id);
    return payload;
  });

  app.addHook("onError", async (request, reply, error) => {
    request.log.error(
      {
        reqId: request.id,
        method: request.method,
        url: request.url,
        route: request.routeOptions?.url ?? null,
        statusCode: reply.statusCode,
        userId: (request as any).user?.id ?? null,
        orgId:
          (request.params as Record<string, string> | undefined)?.groupId ??
          (request as any).member?.organizationId ??
          null,
        err: {
          name: error.name,
          message: error.message,
        },
      },
      "request error",
    );
  });

  app.addHook("onResponse", async (request, reply) => {
    const statusCode = reply.statusCode;
    const responseTimeMs = Math.round(reply.elapsedTime * 100) / 100;

    const logData = {
      reqId: request.id,
      method: request.method,
      url: request.url,
      route: request.routeOptions?.url ?? null,
      statusCode,
      responseTimeMs,
      userId: (request as any).user?.id ?? null,
      orgId:
        (request.params as Record<string, string> | undefined)?.groupId ??
        (request as any).member?.organizationId ??
        null,
      headers: pickSafeHeaders(request.headers),
    };

    if (statusCode >= 500) {
      request.log.error(logData, "request failed");
    } else if (statusCode >= 400) {
      request.log.warn(logData, "request client error");
    } else {
      request.log.info(logData, "request completed");
    }
  });
}
