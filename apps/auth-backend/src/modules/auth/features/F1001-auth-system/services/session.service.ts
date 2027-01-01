import { generateToken, hashToken } from "@algonyx-platform/auth";
import type { StartSessionServiceDataType } from "@algonyx-platform/schemas-types/types";
import { SESSION_MAX_HOURS } from "@/constants/session";
import { insertSession, revokeSession } from "@/domain/sessions/sessions.commands";

// `now` is a parameter only so that tests can move the clock.

/** Starts a session. Call it after the password and the account status are checked. */
export async function startSessionService(
  userId: string,
  now = new Date(),
): Promise<StartSessionServiceDataType> {
  const tokens = { sessionToken: generateToken(), csrfToken: generateToken() };
  await insertSession({
    userId,
    sessionTokenHash: hashToken(tokens.sessionToken),
    csrfTokenHash: hashToken(tokens.csrfToken),
    createdAt: now,
    lastActiveAt: now,
    lastRotatedAt: now,
    expiresAt: new Date(now.getTime() + SESSION_MAX_HOURS * 60 * 60 * 1000),
  });
  return tokens;
}

/** Ends this session only; the user's other devices stay signed in. */
export async function endSessionService(sessionId: string, now = new Date()): Promise<void> {
  await revokeSession(sessionId, now);
}
