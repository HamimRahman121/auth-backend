import { AppError } from "./app-error";
import {
  ERROR_TYPES,
  GENERIC_ERROR_MESSAGE,
  SAFE_ERROR_TYPES,
} from "./error-types";
import type {
  ApiError,
  ClassifiedError,
  ClassifyErrorOptions,
  CustomError,
  ErrorDetails,
} from "./types/errors.types";

/**
 * Whether a raw error message comes from the system (database, network,
 * DNS) and must be hidden from the client.
 */
export function isSystemError(message: string): boolean {
  return (
    message.includes("getaddrinfo") ||
    message.includes("ECONNREFUSED") ||
    message.includes("password authentication failed") ||
    message.includes("FATAL") ||
    (message.includes("column") && message.includes("does not exist")) ||
    (message.includes("relation") && message.includes("does not exist")) ||
    (message.includes("table") && message.includes("does not exist")) ||
    message.includes("duplicate key value violates") ||
    message.includes("syntax error") ||
    message.includes("invalid input syntax") ||
    message.includes("EAI_AGAIN")
  );
}

/**
 * Turn whatever an error carries as `details` into the body's object shape: an
 * object passes through, a string becomes `{ error: "…" }`, anything else is
 * dropped. Every error body's `details` is then an object.
 */
export function toErrorDetails(value: unknown): ErrorDetails {
  if (typeof value === "string") return value ? { error: value } : {};
  if (value && typeof value === "object" && !Array.isArray(value))
    return value as ErrorDetails;
  return {};
}

function isCustomError(error: unknown): error is CustomError {
  return (
    typeof error === "object" &&
    error !== null &&
    "type" in error &&
    typeof (error as CustomError).type === "string"
  );
}

/**
 * Turns anything thrown into the status, safe message and details to send.
 * Framework-free: the HTTP error handler and the queue workers both use it.
 *
 * - `AppError`: its status and type; the message only for safe types.
 * - A plain object with a string `type` (thrown from controllers): mapped by type.
 * - Any other `Error`: always the generic message; 503 when it looks like a
 *   database or network failure.
 */
export function classifyError(
  error: ApiError | CustomError | Error | unknown,
  options: ClassifyErrorOptions = {},
): ClassifiedError {
  let statusCode = 500;
  let message = GENERIC_ERROR_MESSAGE;
  let details: ErrorDetails = {};
  let type = ERROR_TYPES.INTERNAL_SERVER_ERROR;
  let rawMessage = "";
  let showDetails = false;

  if (error instanceof Error) {
    rawMessage = error.message;
  } else if (
    typeof error === "object" &&
    error !== null &&
    "message" in error
  ) {
    rawMessage = (error as CustomError).message || "";
  }

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    type = error.type || ERROR_TYPES.INTERNAL_SERVER_ERROR;
    message = SAFE_ERROR_TYPES.includes(type)
      ? error.message
      : GENERIC_ERROR_MESSAGE;
    details = toErrorDetails(error.details);
    showDetails = error.showDetails;
    return { statusCode, message, details, type, rawMessage, showDetails };
  }

  if (isCustomError(error)) {
    const err = error;
    type = err.type;
    showDetails = err.showDetails ?? false;
    const extra = options.extraSystemTypes?.[err.type];

    switch (err.type) {
      case ERROR_TYPES.VALIDATION:
        return {
          statusCode: 422,
          message: err.message || "Validation error",
          details: err.details
            ? toErrorDetails(err.details)
            : { code: "VALIDATION_ERROR" },
          type,
          rawMessage,
          showDetails,
          schemaDefinition: err.schemaDefinition,
        };
      case ERROR_TYPES.UNAUTHORIZED:
        statusCode = 401;
        message = err.message || "Unauthorized";
        details = toErrorDetails(err.details);
        break;
      case ERROR_TYPES.FORBIDDEN:
        statusCode = 403;
        message = err.message || "Forbidden";
        details = toErrorDetails(err.details);
        break;
      case ERROR_TYPES.BAD_REQUEST:
        statusCode = 400;
        message = err.message || "Bad request";
        details = toErrorDetails(err.details);
        break;
      case ERROR_TYPES.CONFLICT:
        statusCode = 409;
        message = err.message || "Conflict";
        details = toErrorDetails(err.details);
        break;
      case ERROR_TYPES.NOT_FOUND:
        statusCode = 404;
        message = err.message || "Not found";
        details = toErrorDetails(err.details);
        break;
      case ERROR_TYPES.TIMEOUT:
        statusCode = 408;
        message = err.message || "Request timeout";
        details = toErrorDetails(err.details);
        break;
      case ERROR_TYPES.RATE_LIMIT:
        statusCode = 429;
        message = err.message || "Rate limit exceeded";
        details = toErrorDetails(err.details);
        break;
      // System errors - always use the generic message
      case ERROR_TYPES.DATABASE:
        statusCode = 503;
        message = GENERIC_ERROR_MESSAGE;
        details = { code: "DB_ERROR" };
        break;
      case ERROR_TYPES.EXTERNAL_API_ERROR:
        statusCode = 502;
        message = GENERIC_ERROR_MESSAGE;
        details = { code: "EXTERNAL_API_ERROR" };
        break;
      default:
        if (extra) {
          statusCode = extra.statusCode;
          message = GENERIC_ERROR_MESSAGE;
          details = { code: extra.code };
        } else {
          statusCode = err.statusCode ?? 500;
          message = GENERIC_ERROR_MESSAGE;
          details = {};
        }
    }
    return { statusCode, message, details, type, rawMessage, showDetails };
  }

  if (error instanceof Error) {
    // Raw Errors are system errors - never expose their message
    message = GENERIC_ERROR_MESSAGE;
    if (isSystemError(error.message)) {
      statusCode = 503;
      type = ERROR_TYPES.DATABASE;
      details = { code: "SYSTEM_ERROR" };
    }
  }

  return { statusCode, message, details, type, rawMessage, showDetails };
}
