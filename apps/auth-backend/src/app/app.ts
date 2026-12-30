import { createBaseApp } from "@algonyx-platform/express-core";
import type { Express } from "express";
import { RATE_LIMIT_KEYS } from "@/constants/rate-limits";
import { serverConfig } from "@/config/server";
import { csrfProtection } from "@/middleware/csrf.middleware";
import { errorHandler, notFoundHandler } from "@/middleware/error.middleware";
import { globalRateLimiting } from "@/middleware/rate-limit.middleware";
import { registerRoutes } from "@/routes";

export function createApp(): Express {
  const app = createBaseApp({
    cors: { origin: serverConfig.allowedOrigin, credentials: true },
    bodyLimit: serverConfig.bodyLimit,
  });

  app.use(globalRateLimiting(RATE_LIMIT_KEYS.PUBLIC_GENERAL_API));
  app.use(csrfProtection);
  registerRoutes(app);

  // These two must stay after all routes.
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
