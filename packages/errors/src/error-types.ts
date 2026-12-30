export const ERROR_TYPES = {
  VALIDATION: "validation",
  DATABASE: "database",
  UNAUTHORIZED: "unauthorized",
  FORBIDDEN: "forbidden",
  NOT_FOUND: "not_found",
  BAD_REQUEST: "bad_request",
  INTERNAL_SERVER_ERROR: "internal_server_error",
  CONFLICT: "conflict",
  SETUP_REQUIRED: "setup_required",
  TIMEOUT: "timeout",
  SERVER_ERROR: "server_error",
  EXTERNAL_API_ERROR: "external_api_error",
  RATE_LIMIT: "rate_limit",
};

/**
 * Error types whose message is safe to show the client.
 */
export const SAFE_ERROR_TYPES: readonly string[] = [
  ERROR_TYPES.VALIDATION,
  ERROR_TYPES.UNAUTHORIZED,
  ERROR_TYPES.FORBIDDEN,
  ERROR_TYPES.NOT_FOUND,
  ERROR_TYPES.BAD_REQUEST,
  ERROR_TYPES.CONFLICT,
  ERROR_TYPES.RATE_LIMIT,
  ERROR_TYPES.TIMEOUT,
];

export const GENERIC_ERROR_MESSAGE =
  "Something went wrong. Please try again.";
