import { z } from "zod";
import type { BaseApiResponse } from "./base.types";
import { linkTokenSchema } from "./check-link";

export const confirmEmailQuerySchema = z.strictObject(
  { token: linkTokenSchema },
  "Invalid request.",
);
export type ConfirmEmailQuerySchemaType = z.infer<typeof confirmEmailQuerySchema>;

/** What `confirmEmailService` returns to the controller. */
export const confirmEmailServiceDataSchema = z.strictObject({ status: z.literal("Active") });
export type ConfirmEmailServiceDataType = z.infer<typeof confirmEmailServiceDataSchema>;

export type ConfirmEmailResponseType = BaseApiResponse<ConfirmEmailServiceDataType>;
