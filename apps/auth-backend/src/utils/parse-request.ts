import type { z } from "zod";
import { MESSAGES } from "@/constants/messages";
import { AppError } from "@/errors/app-error";

/**
 * Checks the input of a request and returns the cleaned values. Unknown fields are refused.
 * Wrong input throws a 422 with one message for each wrong field. `message` replaces
 * the first field error as the main message (sign-in needs this).
 */
export function parseRequest<T extends z.ZodObject>(
  schema: T,
  rawInput: unknown,
  message?: string,
): z.output<T> {
  const input = rawInput ?? {};
  const result = schema.strict().safeParse(input);
  if (result.success) return result.data as z.output<T>;

  const errors = new Map<string, string>();
  let malformed = false;

  for (const issue of result.error.issues) {
    if (issue.code === "unrecognized_keys") {
      malformed = true;
      for (const key of issue.keys) errors.set(key, MESSAGES.UNKNOWN_FIELD);
      continue;
    }
    const field = issue.path[0];
    if (field === undefined) {
      malformed = true; // The body itself is not an object.
      continue;
    }
    const name = String(field);
    // A missing field is a normal field error; a value of the wrong type is a bad request.
    const wrongType =
      issue.code === "invalid_type" &&
      (input as Record<string, unknown>)[name] !== undefined;
    if (wrongType) malformed = true;
    if (!errors.has(name))
      errors.set(name, wrongType ? MESSAGES.WRONG_TYPE : issue.message);
  }

  const firstError = errors.values().next().value;
  const mainMessage = malformed
    ? MESSAGES.INVALID_REQUEST
    : (message ?? firstError ?? MESSAGES.INVALID_REQUEST);
  throw new AppError(422, mainMessage, { errors: Object.fromEntries(errors) });
}
