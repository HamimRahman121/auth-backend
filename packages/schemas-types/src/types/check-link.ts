import { z } from "zod";

/** The token of a confirmation link. A badly formed one becomes "", which matches no link. */
export const linkTokenSchema = z
  .string()
  .regex(/^[\w-]{43}$/)
  .catch("");

export const checkLinkQuerySchema = z.strictObject({ token: linkTokenSchema }, "Invalid request.");
export type CheckLinkQuerySchemaType = z.infer<typeof checkLinkQuerySchema>;

export const checkLinkResponseSchema = z.strictObject({
  success: z.literal(true),
  message: z.string(),
  data: z.strictObject({ valid: z.literal(true) }),
});
export type CheckLinkResponseType = z.infer<typeof checkLinkResponseSchema>;

/** What `checkLinkService` returns to the controller. */
export type CheckLinkServiceDataType = CheckLinkResponseType["data"];
