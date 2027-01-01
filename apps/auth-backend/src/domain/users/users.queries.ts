import type { User } from "@algonyx-platform/schemas-types/tables";
import { eq } from "drizzle-orm";
import type { DbTransaction } from "@/db/db";
import { users } from "@/db/schema";

/** Finds a user by email and locks the row until the transaction ends. */
export async function findUserByEmailForUpdate(
  tx: DbTransaction,
  email: string,
): Promise<User | undefined> {
  const [user] = await tx.select().from(users).where(eq(users.email, email)).for("update");
  return user;
}
