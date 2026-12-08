import { type FastifyLoggerOptions } from "fastify";
import { type PinoLoggerOptions } from "fastify/types/logger.js";

export interface LoggerConfigOptions {
  nodeEnv: string;
  logLevel: string;
}

export const REDACT_PATHS = [
  "req.headers.authorization",
  "req.headers.cookie",
  'res.headers["set-cookie"]',
  "headers.authorization",
  "headers.cookie",
  "*.password",
  "*.token",
];

export function buildLoggerConfig(
  options: LoggerConfigOptions,
): FastifyLoggerOptions & PinoLoggerOptions {
  const isDev = options.nodeEnv === "development";

  return {
    level: options.logLevel,
    redact: {
      paths: REDACT_PATHS,
      censor: "[REDACTED]",
    },
    ...(isDev
      ? {
          transport: {
            target: "pino-pretty",
            options: {
              colorize: true,
              translateTime: "HH:MM:ss.l",
              ignore: "pid,hostname",
            },
          },
        }
      : {}),
  };
}
