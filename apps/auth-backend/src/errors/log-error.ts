import { DrizzleQueryError } from "drizzle-orm";
import type { Request } from "express";
import { DatabaseError } from "pg";

/**
 * Database errors carry the values of the query (emails, hashes) in their message,
 * so only the safe parts of them are logged.
 */
function toSafeError(error: unknown): Record<string, unknown> {
  if (error instanceof DrizzleQueryError) {
    return {
      name: error.name,
      query: error.query,
      cause: toSafeError(error.cause),
    };
  }
  if (error instanceof DatabaseError) {
    return {
      name: "DatabaseError",
      code: error.code,
      table: error.table,
      constraint: error.constraint,
    };
  }
  if (error instanceof Error) {
    return { name: error.name, message: error.message, stack: error.stack };
  }
  return { name: "UnknownError" };
}

/** Never logs the body, the headers or the query string: they can hold passwords, links and session IDs. */
export function logError(error: unknown, req: Request): void {
  console.error(
    JSON.stringify({
      method: req.method,
      path: req.path,
      error: toSafeError(error),
    }),
  );
}
