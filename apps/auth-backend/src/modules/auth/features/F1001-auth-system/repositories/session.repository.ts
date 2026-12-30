import { and, eq, gt, isNull, or } from "drizzle-orm";
import { db, type DbTransaction } from "@/db/db";
import { sessions, users } from "@/db/schema";

type NewSession = typeof sessions.$inferInsert;

export async function insertSession(values: NewSession): Promise<void> {
  await db.insert(sessions).values(values);
}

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

export async function updateSession(
  tx: DbTransaction,
  sessionId: string,
  values: Partial<NewSession>,
): Promise<void> {
  await tx.update(sessions).set(values).where(eq(sessions.id, sessionId));
}

/** Records the sign-out time. A session that was already signed out keeps its first time. */
export async function revokeSession(sessionId: string, now: Date): Promise<void> {
  await db
    .update(sessions)
    .set({ revokedAt: now })
    .where(and(eq(sessions.id, sessionId), isNull(sessions.revokedAt)));
}
