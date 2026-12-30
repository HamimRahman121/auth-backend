import type { PgErrorLike } from "./types/db.types";

export const PG_ERROR_CODES = {
  UNIQUE_VIOLATION: "23505",
  FOREIGN_KEY_VIOLATION: "23503",
  NOT_NULL_VIOLATION: "23502",
  CHECK_VIOLATION: "23514",
} as const;

// Drizzle wraps the driver error, so the Postgres fields sit on `cause`.
const MAX_CAUSE_DEPTH = 3;

/**
 * The first error in `error`'s cause chain (itself included, up to three
 * levels) that has `code`, and when given, `constraint`. Undefined otherwise.
 */
export function findPgError(
  error: unknown,
  code: string,
  constraint?: string,
): PgErrorLike | undefined {
  let current: unknown = error;
  for (let depth = 0; current && depth < MAX_CAUSE_DEPTH; depth++) {
    const candidate = current as PgErrorLike;
    if (
      candidate.code === code &&
      (constraint === undefined || candidate.constraint === constraint)
    ) {
      return candidate;
    }
    current = candidate.cause;
  }
  return undefined;
}

/**
 * True when `error` is Postgres refusing a duplicate (23505), and when
 * `constraint` is given, on that constraint or unique index.
 */
export function isUniqueViolation(error: unknown, constraint?: string): boolean {
  return (
    findPgError(error, PG_ERROR_CODES.UNIQUE_VIOLATION, constraint) !== undefined
  );
}
