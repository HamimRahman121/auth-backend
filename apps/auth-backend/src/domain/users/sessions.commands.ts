import { and, eq, isNull } from "drizzle-orm";
import { db, type DbTransaction } from "@/db/db";
import { sessions } from "@/db/schema";

type NewSession = typeof sessions.$inferInsert;

export async function insertSession(values: NewSession): Promise<void> {
  await db.insert(sessions).values(values);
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
