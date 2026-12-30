import { ERROR_TYPES } from "./error-types";
import type { ApiError, ErrorDetails } from "./types/errors.types";

export class AppError extends Error implements ApiError {
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly type?: string;
  public readonly details?: ErrorDetails;
  public readonly showDetails: boolean;

  constructor(
    message: string,
    statusCode: number = 500,
    isOperational: boolean = true,
    type?: string,
    details?: ErrorDetails,
    showDetails: boolean = false,
  ) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.type = type;
    this.details = details;
    this.showDetails = showDetails;

    Error.captureStackTrace(this, this.constructor);
  }
}

// Helper functions to create specific error types
export const createError = {
  validation: (
    message: string,
    details?: ErrorDetails,
    showDetails: boolean = false,
  ) =>
    new AppError(
      message,
      422,
      true,
      ERROR_TYPES.VALIDATION,
      details,
      showDetails,
    ),
  unauthorized: (message: string = "Unauthorized", details?: ErrorDetails) =>
    new AppError(message, 401, true, ERROR_TYPES.UNAUTHORIZED, details),
  forbidden: (message: string = "Forbidden", details?: ErrorDetails) =>
    new AppError(message, 403, true, ERROR_TYPES.FORBIDDEN, details),
  notFound: (message: string = "Resource not found", details?: ErrorDetails) =>
    new AppError(message, 404, true, ERROR_TYPES.NOT_FOUND, details),
  badRequest: (message: string, details?: ErrorDetails) =>
    new AppError(message, 400, true, ERROR_TYPES.BAD_REQUEST, details),
  conflict: (message: string, details?: ErrorDetails) =>
    new AppError(message, 409, true, ERROR_TYPES.CONFLICT, details),
  database: (
    message: string = "Database service unavailable",
    details?: ErrorDetails,
  ) => new AppError(message, 503, true, ERROR_TYPES.DATABASE, details),
  externalApi: (
    message: string = "Upstream service error",
    details?: ErrorDetails,
  ) =>
    new AppError(message, 502, true, ERROR_TYPES.EXTERNAL_API_ERROR, details),
  timeout: (message: string = "Request timeout", details?: ErrorDetails) =>
    new AppError(message, 408, true, ERROR_TYPES.TIMEOUT, details),
  rateLimit: (message: string = "Rate limit exceeded", details?: ErrorDetails) =>
    new AppError(message, 429, true, ERROR_TYPES.RATE_LIMIT, details),
  internal: (message: string = "Internal server error", details?: ErrorDetails) =>
    new AppError(
      message,
      500,
      false,
      ERROR_TYPES.INTERNAL_SERVER_ERROR,
      details,
    ),
};
