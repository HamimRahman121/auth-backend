import { z } from "zod";
import type { BaseApiResponse } from "./base.types";

/** The token of a confirmation link. A badly formed one becomes "", which matches no link. */
export const linkTokenSchema = z
  .string()
  .regex(/^[\w-]{43}$/)
  .catch("");

export const checkLinkQuerySchema = z.strictObject({ token: linkTokenSchema }, "Invalid request.");
export type CheckLinkQuerySchemaType = z.infer<typeof checkLinkQuerySchema>;

/** What `checkLinkService` returns to the controller. */
export const checkLinkServiceDataSchema = z.strictObject({ valid: z.literal(true) });
export type CheckLinkServiceDataType = z.infer<typeof checkLinkServiceDataSchema>;

export type CheckLinkResponseType = BaseApiResponse<CheckLinkServiceDataType>;
