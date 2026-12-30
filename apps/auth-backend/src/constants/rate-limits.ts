import type { DdosProtectionSettings, RateLimitConfig } from "@algonyx-platform/express-core";

/** The limits of the auth endpoints. `time` is the window in seconds. */
export const RATE_LIMITS = {
  /** Every request, per IP. */
  PUBLIC_GENERAL_API: { time: 60, maxRequests: 100, enabled: true },
  AUTH_SIGNUP: { time: 600, maxRequests: 3, enabled: true },
  AUTH_RESEND_VERIFICATION: { time: 600, maxRequests: 3, enabled: true },
  AUTH_VERIFY_EMAIL: { time: 600, maxRequests: 3, enabled: true },
  AUTH_SIGNIN: { time: 60, maxRequests: 5, enabled: true },
  /** GET /session and GET /profile. */
  AUTH_SESSION_INFO: { time: 60, maxRequests: 200, enabled: true },
  AUTH_SIGNOUT: { time: 60, maxRequests: 10, enabled: true },
} satisfies Record<string, RateLimitConfig>;

export type RateLimitKey = keyof typeof RATE_LIMITS;

/** Each key by name (`RATE_LIMIT_KEYS.AUTH_SIGNIN`). */
export const RATE_LIMIT_KEYS = Object.fromEntries(
  Object.keys(RATE_LIMITS).map((key) => [key, key]),
) as { readonly [K in RateLimitKey]: K };

/** Too many requests in a short window bans the IP. */
export const DDOS_PROTECTION: DdosProtectionSettings = {
  rapidWindowSeconds: 10,
  rapidMaxRequests: 500,
  banDurationSeconds: 60 * 60,
};
