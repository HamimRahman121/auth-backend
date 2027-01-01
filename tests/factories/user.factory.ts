import { generateToken, hashToken } from "@algonyx-platform/auth";
import { db } from "../../apps/auth-backend/src/db/db";
import { authTokens, users } from "../../apps/auth-backend/src/db/schema";
import { hashTestPassword } from "../helpers/password";

export const PASSWORD = "Sunny-Lake7";

/** Saves an account straight into the database. */
export async function createUser(email: string, status: "Pending" | "Active") {
  const [user] = await db
    .insert(users)
    .values({
      name: "Sadia Khan",
      email,
      passwordHash: await hashTestPassword(PASSWORD),
      status,
      emailVerifiedAt: status === "Active" ? new Date() : null,
    })
    .returning();
  if (!user) throw new Error("The user was not saved");
  return user;
}

/** Saves a confirmation link, which works unless `values` says otherwise. Returns its token. */
export async function createLink(
  userId: string,
  values: Partial<typeof authTokens.$inferInsert> = {},
): Promise<string> {
  const token = generateToken();
  await db.insert(authTokens).values({ userId, tokenHash: hashToken(token), ...values });
  return token;
}

/** The dates of a link whose 30 minutes ended long ago. */
export const EXPIRED = {
  createdAt: new Date("2026-01-01T10:00:00Z"),
  expiresAt: new Date("2026-01-01T10:30:00Z"),
};
