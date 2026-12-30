import { generateToken, hashToken } from "@algonyx-platform/auth";
import {
  PREVIOUS_SESSION_ID_SECONDS,
  SESSION_IDLE_MINUTES,
  SESSION_MAX_HOURS,
  SESSION_RENEW_MINUTES,
} from "@/constants/session";
import { db } from "@/db/db";
import {
  findSessionForUpdate,
  insertSession,
  revokeSession,
  updateSession,
} from "../repositories/session.repository";

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;

const addTime = (date: Date, ms: number): Date => new Date(date.getTime() + ms);

/** The two secret values for the cookies. The database keeps only their hashes. */
export interface SessionTokens {
  sessionToken: string;
  csrfToken: string;
}

/** The signed-in user and their session, as controllers see them. */
export interface ActiveSession {
  id: string;
  csrfTokenHash: string;
  user: { id: string; name: string; email: string; status: "Pending" | "Active" };
}

// `now` is a parameter only so that tests can move the clock.

/** Starts a session. Call it after the password and the account status are checked. */
export async function startSession(userId: string, now = new Date()): Promise<SessionTokens> {
  const tokens = { sessionToken: generateToken(), csrfToken: generateToken() };
  await insertSession({
    userId,
    sessionTokenHash: hashToken(tokens.sessionToken),
    csrfTokenHash: hashToken(tokens.csrfToken),
    createdAt: now,
    lastActiveAt: now,
    lastRotatedAt: now,
    expiresAt: addTime(now, SESSION_MAX_HOURS * HOUR),
  });
  return tokens;
}

/**
 * Returns the session of a token, or null when it has ended. Counts as activity.
 * `newSessionToken` is set when the session ID was renewed: send it in the cookie.
 */
export async function checkSession(
  sessionToken: string,
  now = new Date(),
): Promise<{ session: ActiveSession; newSessionToken?: string } | null> {
  const tokenHash = hashToken(sessionToken);

  return db.transaction(async (tx) => {
    const row = await findSessionForUpdate(tx, tokenHash, now);
    if (!row) return null;

    const { session, user } = row;
    const idleEnd = addTime(session.lastActiveAt, SESSION_IDLE_MINUTES * MINUTE);
    if (now >= idleEnd || now >= session.expiresAt) return null;

    const active = { id: session.id, csrfTokenHash: session.csrfTokenHash, user };

    // A request that still carries the previous ID never renews again.
    const isCurrentToken = session.sessionTokenHash === tokenHash;
    const renewAt = addTime(session.lastRotatedAt, SESSION_RENEW_MINUTES * MINUTE);
    if (!isCurrentToken || now < renewAt) {
      await updateSession(tx, session.id, { lastActiveAt: now });
      return { session: active };
    }

    const newSessionToken = generateToken();
    await updateSession(tx, session.id, {
      sessionTokenHash: hashToken(newSessionToken),
      previousSessionTokenHash: tokenHash,
      previousTokenExpiresAt: addTime(now, PREVIOUS_SESSION_ID_SECONDS * SECOND),
      lastRotatedAt: now,
      lastActiveAt: now,
    });
    return { session: active, newSessionToken };
  });
}

/** Ends this session only; the user's other devices stay signed in. */
export async function endSession(sessionId: string, now = new Date()): Promise<void> {
  await revokeSession(sessionId, now);
}
