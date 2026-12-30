import { classifyError } from "@algonyx-platform/errors";
import type { ErrorRequestHandler, Request, Response } from "express";
import type { CoreLogger } from "./types/express-core.types";

const sendError = (
  res: Response,
  statusCode: number,
  message: string,
  data: Record<string, unknown> = {},
): void => {
  res.status(statusCode).json({ success: false, message, data });
};

/**
 * What is safe to log. A body parser's message quotes the request body, and a
 * failed query's message lists its parameters; both can hold secrets.
 */
const describeForLog = (error: unknown) => {
  if (!(error instanceof Error)) return { error };
  if (String((error as { type?: unknown }).type).startsWith("entity.")) {
    return { reason: (error as { type?: unknown }).type };
  }
  if (error.message.startsWith("Failed query")) {
    return { reason: error.cause instanceof Error ? error.cause.message : "Failed query" };
  }
  return { reason: error.message, stack: error.stack };
};

/**
 * The app's last middleware: classifies the error (@algonyx-platform/errors),
 * logs it, and sends `{ success: false, message, data }`. `data` is `{}` except
 * for a 422, where it holds `errors`.
 */
export function createErrorHandler({ logger }: { logger: CoreLogger }): ErrorRequestHandler {
  return (error, req, res, _next): void => {
    const classified = classifyError(error);
    // A broken or oversized body comes from the body parser, not from the app.
    const isBadBody = String(error?.type).startsWith("entity.");
    const statusCode = classified.statusCode >= 500 ? 500 : classified.statusCode;

    logger.error("Error occurred:", {
      statusCode,
      method: req.method,
      // The path only: a query string can carry a token (/verify?token=…).
      url: req.originalUrl.split("?")[0],
      ...describeForLog(error),
    });

    const errors = statusCode === 422 ? classified.details.errors : undefined;
    sendError(
      res,
      statusCode,
      isBadBody ? "Invalid request." : classified.message,
      errors ? { errors } : {},
    );
  };
}

/** Any request no route matched. */
export function notFoundHandler(_req: Request, res: Response): void {
  sendError(res, 404, "Not found.");
}
