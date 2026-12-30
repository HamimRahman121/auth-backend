import { createAppLogger } from "@algonyx-platform/logger";

const appLogger = createAppLogger({
  format: process.env.NODE_ENV === "production" ? "json" : "pretty",
});

export const logger = appLogger.logger;
export const closeLogger = appLogger.closeLogger;
