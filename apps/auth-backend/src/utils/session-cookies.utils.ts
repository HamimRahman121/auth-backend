import type { StartSessionServiceDataType } from "@algonyx-platform/schemas-types/types";
import type { CookieOptions, Request, Response } from "express";

const SESSION_COOKIE = "__Host-sid";
const CSRF_COOKIE = "__Host-csrf";

// The browser accepts a `__Host-` cookie only with Secure, Path=/ and no Domain.
// No expiry date: the server decides when a session ends, and can then say so.
const BASE_OPTIONS: CookieOptions = { secure: true, sameSite: "lax", path: "/" };
const SESSION_OPTIONS: CookieOptions = { ...BASE_OPTIONS, httpOnly: true };
// Our own pages read this one, to send it back in the X-CSRF-Token header.
const CSRF_OPTIONS: CookieOptions = { ...BASE_OPTIONS, httpOnly: false };

export function readSessionToken(req: Request): string | undefined {
  const value: unknown = req.cookies[SESSION_COOKIE];
  return typeof value === "string" && value !== "" ? value : undefined;
}

export function setSessionCookie(res: Response, sessionToken: string): void {
  res.cookie(SESSION_COOKIE, sessionToken, SESSION_OPTIONS);
}

/** For sign-in: sets both cookies. */
export function setAuthCookies(
  res: Response,
  { sessionToken, csrfToken }: StartSessionServiceDataType,
): void {
  setSessionCookie(res, sessionToken);
  res.cookie(CSRF_COOKIE, csrfToken, CSRF_OPTIONS);
}

export function clearAuthCookies(res: Response): void {
  res.clearCookie(SESSION_COOKIE, SESSION_OPTIONS);
  res.clearCookie(CSRF_COOKIE, CSRF_OPTIONS);
}
