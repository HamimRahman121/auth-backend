import { hashPassword, verifyPassword } from "@algonyx-platform/auth";
import type {
  SignUpQuerySchemaType,
  SignUpServiceDataType,
} from "@algonyx-platform/schemas-types/types";
import { passwordConfig } from "@/config/server";
import { CONFIRMATION_LINK_MINUTES } from "@/constants/auth";
import { db, type DbTransaction } from "@/db/db";
import { replaceAuthToken } from "@/domain/auth-tokens/auth-tokens.commands";
import { insertPendingUser, updateUser } from "@/domain/users/users.commands";
import { findUserByEmailForUpdate } from "@/domain/users/users.queries";
import { createError } from "@/middleware/error.middleware";
import { createConfirmationLink } from "../utils/create-confirmation-link";
import { sendConfirmationEmail } from "../utils/send-confirmation-email";

/** Saves the newest name and password of a Pending account. Refuses an Active one. */
async function signUpAgain(
  tx: DbTransaction,
  { name, email, password }: SignUpQuerySchemaType,
  passwordHash: string,
): Promise<{ userId: string; passwordChanged: boolean }> {
  const user = await findUserByEmailForUpdate(tx, email);
  if (user?.status !== "Pending") {
    throw createError.conflict("Account already exists. Please sign in.");
  }
  const samePassword = await verifyPassword(password, user.passwordHash, passwordConfig.pepper);
  await updateUser(tx, user.id, samePassword ? { name } : { name, passwordHash });
  return { userId: user.id, passwordChanged: !samePassword };
}

/** Creates or updates a Pending account, then emails a new confirmation link. */
export async function signUpService(input: SignUpQuerySchemaType): Promise<SignUpServiceDataType> {
  const { name, email, password } = input;
  const passwordHash = await hashPassword(password, passwordConfig.pepper);
  const { link, tokenHash } = createConfirmationLink();

  const passwordChanged = await db.transaction(async (tx) => {
    const newUser = await insertPendingUser(tx, { name, email, passwordHash });
    const { userId, passwordChanged } = newUser
      ? { userId: newUser.id, passwordChanged: false }
      : await signUpAgain(tx, input, passwordHash);
    await replaceAuthToken(tx, userId, tokenHash);
    return passwordChanged;
  });

  await sendConfirmationEmail({ to: email, link, passwordChanged });
  return { email, expiresInMinutes: CONFIRMATION_LINK_MINUTES };
}
