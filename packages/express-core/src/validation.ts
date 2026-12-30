import { createError } from "@algonyx-platform/errors";
import type { z } from "zod";

/**
 * Returns a parser for `schema` that throws a 422. `message` is the first
 * problem and `errors` holds one message per wrong field. A `z.strictObject`
 * schema also refuses unknown fields.
 */
export const validateZodSchema = <TSchema extends z.ZodTypeAny>(schema: TSchema) => {
  return (data: unknown): z.infer<TSchema> => {
    const validation = schema.safeParse(data);
    if (validation.success) {
      return validation.data;
    }

    const errors: Record<string, string> = {};
    let message: string | undefined;
    for (const issue of validation.error.issues) {
      if (issue.code === "unrecognized_keys") {
        for (const key of issue.keys) errors[key] ??= "Unknown field.";
        message ??= "Invalid request.";
      } else {
        errors[issue.path.map(String).join(".")] ??= issue.message;
        message ??= issue.message;
      }
    }
    throw createError.validation(message ?? "Invalid request.", { errors });
  };
};
