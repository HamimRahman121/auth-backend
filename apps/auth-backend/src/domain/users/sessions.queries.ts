import { and, eq, gt, isNull, or } from "drizzle-orm";
import type { DbTransaction } from "@/db/db";
import { sessions, users } from "@/db/schema";

/**
 * Finds the session a token belongs to, with its user, and locks it until the transaction
 * ends, so requests arriving together are handled one by one. The previous token also
 * matches until its extra time is over.
 */
export async function findSessionForUpdate(tx: DbTransaction, tokenHash: string, now: Date) {
  const [row] = await tx
    .select({
      session: sessions,
      user: { id: users.id, name: users.name, email: users.email, status: users.status },
    })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(
      and(
        isNull(sessions.revokedAt),
        or(
          eq(sessions.sessionTokenHash, tokenHash),
          and(
            eq(sessions.previousSessionTokenHash, tokenHash),
            gt(sessions.previousTokenExpiresAt, now),
          ),
        ),
      ),
    )
    .for("update", { of: sessions });
  return row;
}
