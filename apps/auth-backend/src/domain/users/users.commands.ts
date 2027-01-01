import type { User } from "@algonyx-platform/schemas-types/tables";
import { and, eq, sql } from "drizzle-orm";
import type { DbTransaction } from "@/db/db";
import { users } from "@/db/schema";

/** Adds a Pending user. Returns undefined, and adds nothing, when the email is taken. */
export async function insertPendingUser(
  tx: DbTransaction,
  values: Pick<User, "name" | "email" | "passwordHash">,
): Promise<Pick<User, "id"> | undefined> {
  const [user] = await tx
    .insert(users)
    .values(values)
    .onConflictDoNothing({ target: users.email })
    .returning({ id: users.id });
  return user;
}

export async function updateUser(
  tx: DbTransaction,
  userId: string,
  values: Partial<Pick<User, "name" | "passwordHash">>,
): Promise<void> {
  await tx.update(users).set(values).where(eq(users.id, userId));
}

/** Makes a Pending user Active. Returns false when the user is not Pending any more. */
export async function activateUser(tx: DbTransaction, userId: string): Promise<boolean> {
  const rows = await tx
    .update(users)
    .set({ status: "Active", emailVerifiedAt: sql`now()` })
    .where(and(eq(users.id, userId), eq(users.status, "Pending")))
    .returning({ id: users.id });
  return rows.length === 1;
}
