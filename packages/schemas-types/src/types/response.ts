import { z } from "zod";

/** The standard success answer around the `data` of one endpoint. */
export function createResponseSchema<T extends z.ZodObject>(dataSchema: T) {
  return z.object({
    success: z.literal(true),
    message: z.string(),
    data: dataSchema,
  });
}

export type ResponseSchema = ReturnType<typeof createResponseSchema>;

/** The standard error answer. `data.errors` holds one message for each wrong field. */
export const errorResponseSchema = z.object({
  success: z.literal(false),
  message: z.string(),
  data: z.record(z.string(), z.unknown()),
});

export type ErrorResponse = z.infer<typeof errorResponseSchema>;
