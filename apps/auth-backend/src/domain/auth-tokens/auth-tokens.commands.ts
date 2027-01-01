import { and, eq, isNull, sql } from "drizzle-orm";
import { CONFIRMATION_LINK_MINUTES } from "@/constants/auth";
import type { DbTransaction } from "@/db/db";
import { authTokens, users } from "@/db/schema";

/** Turns off every older link of the user, then saves the new one. */
export async function replaceAuthToken(
  tx: DbTransaction,
  userId: string,
  tokenHash: string,
): Promise<void> {
  // Lock the user, so two requests at the same time wait for each other.
  await tx.select({ id: users.id }).from(users).where(eq(users.id, userId)).for("update");

  await tx
    .update(authTokens)
    .set({ invalidatedAt: sql`now()` })
    .where(
      and(
        eq(authTokens.userId, userId),
        isNull(authTokens.usedAt),
        isNull(authTokens.invalidatedAt),
      ),
    );

  await tx.insert(authTokens).values({
    userId,
    tokenHash,
    expiresAt: sql`now() + make_interval(mins => ${CONFIRMATION_LINK_MINUTES})`,
  });
}

/** Marks a link as used. Returns false when it was used or replaced in the meantime. */
export async function markLinkUsed(tx: DbTransaction, linkId: string): Promise<boolean> {
  const rows = await tx
    .update(authTokens)
    .set({ usedAt: sql`now()` })
    .where(
      and(eq(authTokens.id, linkId), isNull(authTokens.usedAt), isNull(authTokens.invalidatedAt)),
    )
    .returning({ id: authTokens.id });
  return rows.length === 1;
}
