import { hashToken } from "@algonyx-platform/auth";
import type {
  ConfirmEmailQuerySchemaType,
  ConfirmEmailServiceDataType,
} from "@algonyx-platform/schemas-types/types";
import { db } from "@/db/db";
import { markLinkUsed } from "@/domain/auth-tokens/auth-tokens.commands";
import { findWorkingLink } from "@/domain/auth-tokens/auth-tokens.queries";
import { activateUser } from "@/domain/users/users.commands";
import { createError } from "@/middleware/error.middleware";

/** Makes the account Active and the link used: both, or neither. */
export async function confirmEmailService({
  token,
}: ConfirmEmailQuerySchemaType): Promise<ConfirmEmailServiceDataType> {
  await db.transaction(async (tx) => {
    const link = await findWorkingLink(tx, hashToken(token));
    // The user row first, as in `replaceAuthToken`, so the two never wait for each other.
    const confirmed =
      link && (await activateUser(tx, link.userId)) && (await markLinkUsed(tx, link.id));
    if (!confirmed) throw createError.badRequest("Invalid or expired link.");
  });
  return { status: "Active" };
}
