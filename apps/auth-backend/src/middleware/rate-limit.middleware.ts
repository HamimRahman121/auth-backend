import { createRateLimiter, type RateLimitIdentityOptions } from "@algonyx-platform/express-core";
import type { RequestHandler } from "express";
import { DDOS_PROTECTION, RATE_LIMITS, type RateLimitKey } from "@/constants/rate-limits";
import { redisClient } from "@/infrastructure/cache/redis-client";
import { logger } from "@/infrastructure/monitoring/logger";
import { formatRetryWait } from "@/utils/rate-limit-message";

// Counters are kept in Redis, or in memory while it is down. The global limit
// is skipped on local development; the route limits always apply.
const rateLimiter = createRateLimiter<RateLimitKey>({
  store: redisClient,
  logger,
  getConfig: async (key) => RATE_LIMITS[key],
  buildExceededMessage: (_key, seconds) =>
    `Too many attempts. Try again in ${formatRetryWait(seconds)}`,
  formatRetryWait,
  ddos: DDOS_PROTECTION,
  skipGlobalLimit: process.env.NODE_ENV === "development",
});

/** Limits each client IP. */
export function rateLimitingOnIndividualIp(rateLimitKey: RateLimitKey): RequestHandler {
  return rateLimiter.perIp(rateLimitKey);
}

/** Limits each route + IP + identity (body email/fields, else the signed-in user). */
export function rateLimitingOnIndividualUserAndIp(
  rateLimitKey: RateLimitKey,
  identity: RateLimitIdentityOptions = {},
): RequestHandler {
  return rateLimiter.perUserAndIp(rateLimitKey, identity);
}

/** The app-wide limit per IP, with the DDoS ban in front of it. */
export function globalRateLimiting(rateLimitKey: RateLimitKey): RequestHandler {
  return rateLimiter.global(rateLimitKey);
}
