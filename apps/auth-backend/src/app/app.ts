import express, { type Express } from "express";
import { checkOrigin } from "@/middleware/check-origin";
import { errorHandler, notFoundHandler } from "@/middleware/error-handler";
import { registerRoutes } from "@/routes";

const BODY_SIZE_LIMIT = "10kb";

export function createApp(): Express {
  const app = express();
  app.use(checkOrigin);
  app.use(express.json({ limit: BODY_SIZE_LIMIT }));
  registerRoutes(app);
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
