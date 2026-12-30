import type { CsrfCheckResult, RequestOriginHeaders } from "./types/auth.types";

/** The origin (`scheme://host[:port]`) of a URL, or null when it is not one. */
export const normalizeOrigin = (value: string): string | null => {
  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
};

/** The trusted browser origins from site URLs; with `httpsOnly`, plain-HTTP ones are dropped. */
export const buildTrustedOrigins = (siteUrls: string[], { httpsOnly }: { httpsOnly: boolean }): Set<string> =>
  new Set(
    siteUrls
      .map(normalizeOrigin)
      .filter((origin): origin is string => !!origin && (!httpsOnly || origin.startsWith("https://"))),
  );

/**
 * Checks the request's Origin (or, without one, its Referer) against the
 * trusted origins. A present untrusted origin is always refused; a missing
 * one is refused only when `requireTrustedOrigin` is set.
 */
export const checkCsrfOrigin = (
  { origin, referer }: RequestOriginHeaders,
  trustedOrigins: Set<string>,
  requireTrustedOrigin: boolean,
): CsrfCheckResult => {
  const requestOrigin = origin ? normalizeOrigin(origin) : referer ? normalizeOrigin(referer) : null;
  if (!requestOrigin) {
    return requireTrustedOrigin ? { valid: false, error: "CSRF request origin missing" } : { valid: true };
  }
  if (!trustedOrigins.has(requestOrigin)) {
    return { valid: false, error: "CSRF request origin is not trusted" };
  }
  return { valid: true };
};

