import { hashPassword } from "@algonyx-platform/auth";
import type {
  SignUpQuerySchemaType,
  SignUpServiceDataType,
} from "@algonyx-platform/schemas-types/types";
import { passwordConfig } from "@/config/server";
import { CONFIRMATION_LINK_MINUTES } from "@/constants/auth";
import { db } from "@/db/db";
import { replaceAuthToken } from "@/domain/auth-tokens/auth-tokens.commands";
import { insertPendingUser } from "@/domain/users/users.commands";
import { createError } from "@/middleware/error.middleware";
import { signUpAgain } from "../repositories/sign-up-again.repository";
import { createConfirmationLink } from "../utils/create-confirmation-link";
import { sendConfirmationEmail } from "../utils/send-confirmation-email";

/** Creates or updates a Pending account, then emails a new confirmation link. */
export async function signUpService(input: SignUpQuerySchemaType): Promise<SignUpServiceDataType> {
  const { name, email, password } = input;
  const passwordHash = await hashPassword(password, passwordConfig.pepper);
  const { link, tokenHash } = createConfirmationLink();

  const passwordChanged = await db.transaction(async (tx) => {
    const newUser = await insertPendingUser(tx, { name, email, passwordHash });
    const account = newUser
      ? { userId: newUser.id, passwordChanged: false }
      : await signUpAgain(tx, input, passwordHash);
    if (!account) throw createError.conflict("Account already exists. Please sign in.");

    await replaceAuthToken(tx, account.userId, tokenHash);
    return account.passwordChanged;
  });

  await sendConfirmationEmail({ to: email, link, passwordChanged });
  return { email, expiresInMinutes: CONFIRMATION_LINK_MINUTES };
}
