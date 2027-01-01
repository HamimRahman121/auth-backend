import { generateToken, hashToken } from "@algonyx-platform/auth";
import { asyncHandler } from "@algonyx-platform/express-core";
import type { User } from "@algonyx-platform/schemas-types/tables";
import type { Request, Response } from "express";
import {
  PREVIOUS_SESSION_ID_SECONDS,
  SESSION_IDLE_MINUTES,
  SESSION_RENEW_MINUTES,
} from "@/constants/session";
import { db } from "@/db/db";
import { updateSession } from "@/domain/sessions/sessions.commands";
import { findSessionForUpdate } from "@/domain/sessions/sessions.queries";
import { createError } from "@/middleware/error.middleware";
import {
  clearAuthCookies,
  readSessionToken,
  setSessionCookie,
} from "@/utils/session-cookies.utils";

const SAFE_METHODS = ["GET", "HEAD", "OPTIONS"];

/** The signed-in user and their session, as controllers see them. */
export interface ActiveSession {
  id: string;
  csrfTokenHash: string;
  user: Pick<User, "id" | "name" | "email" | "status">;
}

/**
 * Returns the session of a token, or null when it has ended. Counts as activity.
 * `newSessionToken` is set when the session ID was renewed: send it in the cookie.
 * `now` is a parameter only so that tests can move the clock.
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
    const idleEnd = new Date(session.lastActiveAt.getTime() + SESSION_IDLE_MINUTES * 60 * 1000);
    if (now >= idleEnd || now >= session.expiresAt) return null;

    const active = { id: session.id, csrfTokenHash: session.csrfTokenHash, user };

    // A request that still carries the previous ID never renews again.
    const isCurrentToken = session.sessionTokenHash === tokenHash;
    const renewAt = new Date(session.lastRotatedAt.getTime() + SESSION_RENEW_MINUTES * 60 * 1000);
    if (!isCurrentToken || now < renewAt) {
      await updateSession(tx, session.id, { lastActiveAt: now });
      return { session: active };
    }

    const newSessionToken = generateToken();
    await updateSession(tx, session.id, {
      sessionTokenHash: hashToken(newSessionToken),
      previousSessionTokenHash: tokenHash,
      previousTokenExpiresAt: new Date(now.getTime() + PREVIOUS_SESSION_ID_SECONDS * 1000),
      lastRotatedAt: now,
      lastActiveAt: now,
    });
    return { session: active, newSessionToken };
  });
}

/** Finds the session of the request, renews its cookie when needed and checks the CSRF token. */
async function loadSession(req: Request, res: Response, sessionToken: string): Promise<boolean> {
  const result = await checkSession(sessionToken);
  if (!result) return false;

  const { session, newSessionToken } = result;
  if (newSessionToken) setSessionCookie(res, newSessionToken);

  if (!SAFE_METHODS.includes(req.method)) {
    const csrfToken = req.get("x-csrf-token");
    if (!csrfToken || hashToken(csrfToken) !== session.csrfTokenHash) {
      throw createError.forbidden("Request blocked.");
    }
  }

  res.locals.session = session;
  res.locals.userId = session.user.id; // The rate limiter reads this one.
  return true;
}

/** For endpoints that need a signed-in user. Answers 401 when there is none. */
export const requireSession = asyncHandler(async (req, res, next) => {
  const sessionToken = readSessionToken(req);
  if (!sessionToken) throw createError.unauthorized("Please sign in.");

  if (!(await loadSession(req, res, sessionToken))) {
    clearAuthCookies(res);
    throw createError.unauthorized("Session expired. Please sign in.");
  }
  next();
});

/** For sign-out, which also answers 200 when the session has already ended. */
export const optionalSession = asyncHandler(async (req, res, next) => {
  const sessionToken = readSessionToken(req);
  if (sessionToken) await loadSession(req, res, sessionToken);
  next();
});

/** The session after `optionalSession`: undefined when nobody is signed in. */
export function findSession(res: Response): ActiveSession | undefined {
  return res.locals.session as ActiveSession | undefined;
}

/** The session after `requireSession`. */
export function getSession(res: Response): ActiveSession {
  const session = findSession(res);
  if (!session) throw new Error("This route is missing requireSession");
  return session;
}
