import Fastify from "fastify";
import cors from "@fastify/cors";
import { env } from "./env.js";
import { buildLoggerConfig } from "./config/logger.js";
import { registerRequestLogger } from "./plugins/requestLogger.js";
import { authRoutes } from "./routes/auth.routes.js";
import { taskRoutes } from "./routes/tasks.routes.js";
import { organizationRoutes } from "./routes/organization.routes.js";
import { userRoutes } from "./routes/user.routes.js";

const app = Fastify({
  logger: buildLoggerConfig({
    nodeEnv: env.NODE_ENV,
    logLevel: env.LOG_LEVEL,
  }),
  disableRequestLogging: true,
});

async function start() {
  registerRequestLogger(app);

  await app.register(cors, {
    origin: env.CORS_ORIGIN,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "Cookie"],
    exposedHeaders: ["Set-Cookie", "X-Request-Id"],
  });

  await app.register(authRoutes);
  await app.register(taskRoutes);
  await app.register(organizationRoutes);
  await app.register(userRoutes);

  try {
    await app.listen({ port: env.PORT, host: "0.0.0.0" });
    console.log(`Server running on http://localhost:${env.PORT}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

start();
