import type { ErrorRequestHandler, RequestHandler } from "express";
import { MESSAGES } from "@/constants/messages";
import { AppError } from "@/errors/app-error";
import { logError } from "@/errors/log-error";
import { sendError } from "@/utils/response";

export const notFoundHandler: RequestHandler = (_req, res) => {
  sendError(res, 404, MESSAGES.NOT_FOUND);
};

/** Only errors that Express or its JSON reader made for a bad request count as the user's mistake. */
function getClientErrorStatus(error: unknown): number | undefined {
  const { status, expose } = (error ?? {}) as {
    status?: unknown;
    expose?: unknown;
  };
  const isRequestError = expose === true || error instanceof URIError;
  return isRequestError &&
    typeof status === "number" &&
    status >= 400 &&
    status < 500
    ? status
    : undefined;
}

// Express knows an error handler by its four parameters, so keep all four.
export const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  if (error instanceof AppError) {
    sendError(res, error.status, error.message, error.data);
    return;
  }
  const clientStatus = getClientErrorStatus(error);
  if (clientStatus !== undefined) {
    sendError(res, clientStatus === 413 ? 413 : 400, MESSAGES.INVALID_REQUEST);
    return;
  }
  logError(error, req);
  sendError(res, 500, MESSAGES.SERVER_ERROR);
};
