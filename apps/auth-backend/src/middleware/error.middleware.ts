import { createErrorHandler } from "@algonyx-platform/express-core";
import { logger } from "@/infrastructure/monitoring/logger";

// Controllers and services throw these.
export { AppError, createError } from "@algonyx-platform/errors";
export { notFoundHandler } from "@algonyx-platform/express-core";

/** Must be the last middleware in the app. */
export const errorHandler = createErrorHandler({ logger });
