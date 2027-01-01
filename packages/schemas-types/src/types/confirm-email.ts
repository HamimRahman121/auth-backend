import { z } from "zod";
import { linkTokenSchema } from "./check-link";

export const confirmEmailQuerySchema = z.strictObject(
  { token: linkTokenSchema },
  "Invalid request.",
);
export type ConfirmEmailQuerySchemaType = z.infer<typeof confirmEmailQuerySchema>;

export const confirmEmailResponseSchema = z.strictObject({
  success: z.literal(true),
  message: z.string(),
  data: z.strictObject({ status: z.literal("Active") }),
});
export type ConfirmEmailResponseType = z.infer<typeof confirmEmailResponseSchema>;

/** What `confirmEmailService` returns to the controller. */
export type ConfirmEmailServiceDataType = ConfirmEmailResponseType["data"];
