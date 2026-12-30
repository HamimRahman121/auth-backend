import { hashToken } from "@algonyx-platform/auth";
import { asyncHandler } from "@algonyx-platform/express-core";
import type { Request, Response } from "express";
import { createError } from "@/middleware/error.middleware";
import {
  type ActiveSession,
  checkSession,
} from "@/modules/auth/features/F1001-auth-system/services/session.service";
import {
  clearAuthCookies,
  readSessionToken,
  setSessionCookie,
} from "@/modules/auth/features/F1001-auth-system/utils/session-cookies";

const SAFE_METHODS = ["GET", "HEAD", "OPTIONS"];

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
