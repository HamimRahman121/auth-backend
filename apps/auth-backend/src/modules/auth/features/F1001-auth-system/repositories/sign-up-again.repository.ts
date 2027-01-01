import { verifyPassword } from "@algonyx-platform/auth";
import type { SignUpQuerySchemaType } from "@algonyx-platform/schemas-types/types";
import { passwordConfig } from "@/config/server";
import type { DbTransaction } from "@/db/db";
import { updateUser } from "@/domain/users/users.commands";
import { findUserByEmailForUpdate } from "@/domain/users/users.queries";

/**
 * Saves the newest name and password of a Pending account. Returns undefined, and
 * changes nothing, when the account is not Pending.
 */
export async function signUpAgain(
  tx: DbTransaction,
  { name, email, password }: SignUpQuerySchemaType,
  passwordHash: string,
): Promise<{ userId: string; passwordChanged: boolean } | undefined> {
  const user = await findUserByEmailForUpdate(tx, email);
  if (user?.status !== "Pending") return undefined;

  const samePassword = await verifyPassword(password, user.passwordHash, passwordConfig.pepper);
  await updateUser(tx, user.id, samePassword ? { name } : { name, passwordHash });
  return { userId: user.id, passwordChanged: !samePassword };
}
