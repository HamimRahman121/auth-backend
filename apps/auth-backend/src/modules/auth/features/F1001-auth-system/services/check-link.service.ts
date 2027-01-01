import { hashToken } from "@algonyx-platform/auth";
import type {
  CheckLinkQuerySchemaType,
  CheckLinkServiceDataType,
} from "@algonyx-platform/schemas-types/types";
import { db } from "@/db/db";
import { findWorkingLink } from "@/domain/auth-tokens/auth-tokens.queries";
import { createError } from "@/middleware/error.middleware";

/** Says whether a confirmation link still works. Never uses it up. */
export async function checkLinkService({
  token,
}: CheckLinkQuerySchemaType): Promise<CheckLinkServiceDataType> {
  const link = await findWorkingLink(db, hashToken(token));
  if (!link) throw createError.badRequest("Invalid or expired link.");
  return { valid: true };
}
