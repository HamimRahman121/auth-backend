// The `details` of an error body: always a plain object, never a string or a
// list, so every endpoint's error has one shape (`{ code, … }`).
export type ErrorDetails = Record<string, unknown>;

/**
 * The body every error response sends. `details` only when the environment or
 * the error allows it; `type` and `rawErrorMessage` only outside production.
 */
export interface ErrorResponseBody {
  success: false;
  // the message that is safe to show the user
  message: string;
  // extra context the UI may read (`details.code`)
  details?: ErrorDetails;
  // the ERROR_TYPES value (validation, not_found, …); debugging aid
  type?: string;
  // the original error message; debugging aid
  rawErrorMessage?: string;
}

export interface ApiError extends Error {
  // the HTTP status the error is sent with
  statusCode?: number;
  // whether the error is expected (not a bug)
  isOperational?: boolean;
  // the ERROR_TYPES value the error maps from
  type?: string;
  // extra detail sent in the error body
  details?: ErrorDetails;
  // the machine-readable error code
  code?: string;
  // whether details are sent to the client
  showDetails?: boolean;
}

export interface CustomError {
  // the ERROR_TYPES value the error maps from
  type: string;
  // the message sent in the error body
  message?: string;
  // the HTTP status the error is sent with
  statusCode?: number;
  // extra detail sent in the error body; a thrown plain object may carry
  // anything, so the classifier turns it into an object
  details?: unknown;
  // a message that replaces the default one
  customMessage?: string;
  // the machine-readable error code
  code?: string;
  // the schema that failed validation, for the error details
  schemaDefinition?: unknown;
  // whether details are sent to the client
  showDetails?: boolean;
}

// An extra error type a product adds, treated like a system error: the
// client always gets the generic message.
export interface ExtraSystemErrorType {
  // the HTTP status sent for this type
  statusCode: number;
  // the code put in the error details
  code: string;
}

export interface ClassifyErrorOptions {
  // product error types, keyed by their `type` string
  extraSystemTypes?: Record<string, ExtraSystemErrorType>;
}

export interface ClassifiedError {
  // the HTTP status to send
  statusCode: number;
  // the message that is safe to show the client
  message: string;
  // extra detail; sent only when the caller allows it
  details: ErrorDetails;
  // the ERROR_TYPES value the error was classified as
  type: string;
  // the original message, for logs only
  rawMessage: string;
  // whether the error asked for its details to be sent
  showDetails: boolean;
  // present only for a validation error thrown as a plain object
  schemaDefinition?: unknown;
}
