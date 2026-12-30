import { createHash } from "node:crypto";
import { createError } from "@algonyx-platform/errors";
import type { NextFunction, Request, RequestHandler, Response } from "express";
import type {
  CreateRateLimiterOptions,
  RateLimitCounter,
  RateLimiter,
  RateLimitIdentityOptions,
} from "./types/rate-limiter.types";

const RAPID_ALERT_THRESHOLDS = new Set([100, 250, 500]);
const MAX_MEMORY_COUNTERS = 10000;
const MAX_MEMORY_BANS = 10000;

// With `trust proxy` set on the app, Express resolves req.ip from
// X-Forwarded-For correctly. Do NOT read raw headers — they can be spoofed.
function getClientIP(req: Request): string {
  return req.ip ?? req.socket.remoteAddress ?? "127.0.0.1";
}

function hashKeyPart(value: string): string {
  return createHash("sha256").update(value).digest("hex").slice(0, 32);
}

function normalizeIdentity(value: unknown): string | null {
  if (typeof value !== "string") return null;

  const normalizedValue = value.trim().toLowerCase();
  return normalizedValue.length > 0 ? normalizedValue : null;
}

function getRouteScope(req: Request): string {
  const routePath = req.route?.path;
  const normalizedRoutePath = Array.isArray(routePath)
    ? routePath.map(String).join("|")
    : routePath
      ? String(routePath)
      : req.path;

  return `${req.method}:${req.baseUrl}${normalizedRoutePath}`;
}

function getUserIdFromLocals(res: Response): string | null {
  const userId = res.locals.userId;

  if (typeof userId === "string" && userId.trim()) return userId.trim();
  if (typeof userId === "number") return String(userId);

  return null;
}

function getRouteIdentityKey(
  req: Request,
  res: Response,
  { checkEmail, identityBodyFields = [] }: RateLimitIdentityOptions,
): string {
  const requestIdentityFields = new Set([
    ...(checkEmail ? ["email"] : []),
    ...identityBodyFields,
  ]);

  for (const field of requestIdentityFields) {
    const normalizedValue = normalizeIdentity(req.body?.[field]);
    if (normalizedValue) {
      return `${field}:${hashKeyPart(normalizedValue)}`;
    }
  }

  const userId = getUserIdFromLocals(res);
  if (userId) return `user:${hashKeyPart(userId)}`;

  return "anonymous";
}

function normalizeTtl(ttl: number, fallback: number): number {
  return ttl > 0 ? ttl : fallback;
}

/**
 * Builds the app's rate limiters. Counters live in the store (Redis), in
 * memory while it is down. Each limiter answers 429 with a Retry-After header
 * through the app's error handler.
 */
export function createRateLimiter<TKey extends string>(
  options: CreateRateLimiterOptions<TKey>,
): RateLimiter<TKey> {
  const {
    store,
    logger,
    getConfig,
    buildExceededMessage,
    formatRetryWait,
    ddos,
    skipGlobalLimit = false,
    keyPrefix = "rate-limit",
  } = options;
  const {
    rapidWindowSeconds: RAPID_WINDOW_SECONDS,
    rapidMaxRequests: RAPID_MAX_REQUESTS,
    banDurationSeconds: TEMPORARY_BAN_SECONDS,
  } = ddos;

  const memoryCounters = new Map<
    string,
    { requests: number; expiresAt: number }
  >();
  const memoryBans = new Map<string, number>();

  function pruneExpiredMemoryBans(now: number): void {
    for (const [key, expiresAt] of memoryBans.entries()) {
      if (expiresAt <= now) {
        memoryBans.delete(key);
      }
    }
  }

  function pruneExpiredMemoryCounters(now: number): void {
    for (const [key, counter] of memoryCounters.entries()) {
      if (counter.expiresAt <= now) {
        memoryCounters.delete(key);
      }
    }
  }

  function buildRouteRateLimitKey(
    req: Request,
    res: Response,
    identity: RateLimitIdentityOptions,
  ): string {
    return [
      keyPrefix,
      "route",
      hashKeyPart(getRouteScope(req)),
      `ip:${hashKeyPart(getClientIP(req))}`,
      getRouteIdentityKey(req, res, identity),
    ].join(":");
  }

  function buildIpRateLimitKey(req: Request): string {
    return [keyPrefix, "ip", hashKeyPart(getClientIP(req))].join(":");
  }

  function incrementMemoryCounter(
    key: string,
    windowSeconds: number,
  ): RateLimitCounter {
    const now = Date.now();
    const existingCounter = memoryCounters.get(key);

    if (!existingCounter || existingCounter.expiresAt <= now) {
      if (memoryCounters.size >= MAX_MEMORY_COUNTERS) {
        pruneExpiredMemoryCounters(now);
      }

      const expiresAt = now + windowSeconds * 1000;
      memoryCounters.set(key, { requests: 1, expiresAt });

      return { requests: 1, ttl: windowSeconds };
    }

    existingCounter.requests += 1;

    return {
      requests: existingCounter.requests,
      ttl: Math.ceil((existingCounter.expiresAt - now) / 1000),
    };
  }

  async function incrementRateLimitCounter(
    key: string,
    windowSeconds: number,
  ): Promise<RateLimitCounter> {
    if (!store.isRedisConnected()) {
      return incrementMemoryCounter(key, windowSeconds);
    }

    const requests = await store.increment(key);
    if (requests <= 0) {
      return incrementMemoryCounter(key, windowSeconds);
    }

    if (requests === 1) {
      await store.expire(key, windowSeconds);
      return { requests, ttl: windowSeconds };
    }

    const ttl = await store.ttl(key);
    if (ttl <= 0) {
      await store.expire(key, windowSeconds);
      return { requests, ttl: windowSeconds };
    }

    return { requests, ttl };
  }

  function getMemoryBanTtl(key: string): number | null {
    const expiresAt = memoryBans.get(key);
    if (!expiresAt) return null;

    const now = Date.now();
    if (expiresAt <= now) {
      memoryBans.delete(key);
      return null;
    }

    return Math.ceil((expiresAt - now) / 1000);
  }

  async function getBanTtl(key: string): Promise<number | null> {
    const memoryBanTtl = getMemoryBanTtl(key);
    if (memoryBanTtl) return memoryBanTtl;

    if (!store.isRedisConnected()) return null;

    const isBanned = await store.get(key);
    if (!isBanned) return null;

    const ttl = await store.ttl(key);
    return normalizeTtl(ttl, TEMPORARY_BAN_SECONDS);
  }

  async function setTemporaryBan(key: string): Promise<void> {
    const now = Date.now();
    if (memoryBans.size >= MAX_MEMORY_BANS) {
      pruneExpiredMemoryBans(now);
    }
    memoryBans.set(key, now + TEMPORARY_BAN_SECONDS * 1000);

    if (!store.isRedisConnected()) return;

    try {
      await store.set(key, "rapid-rate-limit", TEMPORARY_BAN_SECONDS);
    } catch (error) {
      logger.error("Redis temporary ban write failed:", error);
    }
  }

  function throwRateLimitExceeded(
    res: Response,
    rateLimitKey: TKey,
    ttl: number,
    fallbackTtl: number,
    rawResponse: number,
  ): never {
    const retryAfter = normalizeTtl(ttl, fallbackTtl);
    // The header stays in seconds (HTTP spec); only the message shows minutes.
    res.setHeader("Retry-After", String(retryAfter));

    const message = buildExceededMessage(rateLimitKey, retryAfter);

    throw createError.rateLimit(message, {
      error: message,
      hint: "Please try again after some time.",
      rawResponse,
    });
  }

  function perIp(rateLimitKey: TKey): RequestHandler {
    return async function (req: Request, res: Response, next: NextFunction) {
      try {
        const { time, maxRequests, enabled } = await getConfig(rateLimitKey);
        if (enabled) {
          // Do NOT exempt crawlers here — User-Agent is trivially spoofed and
          // legitimate crawlers never hit auth/API endpoints.
          const key = buildIpRateLimitKey(req);
          const { requests, ttl } = await incrementRateLimitCounter(key, time);

          if (requests > maxRequests) {
            throwRateLimitExceeded(res, rateLimitKey, ttl, time, requests);
          }
        }
      } catch (error) {
        return next(error);
      }
      next();
    };
  }

  function perUserAndIp(
    rateLimitKey: TKey,
    { checkEmail = false, identityBodyFields }: RateLimitIdentityOptions = {},
  ): RequestHandler {
    return async function (req: Request, res: Response, next: NextFunction) {
      try {
        const { time, maxRequests, enabled } = await getConfig(rateLimitKey);
        if (enabled) {
          const key = buildRouteRateLimitKey(req, res, {
            checkEmail,
            identityBodyFields,
          });
          const { requests, ttl } = await incrementRateLimitCounter(key, time);

          if (requests > maxRequests) {
            throwRateLimitExceeded(res, rateLimitKey, ttl, time, requests);
          }
        }
      } catch (error) {
        return next(error);
      }
      next();
    };
  }

  // Multi-tier rate limiting with DDoS detection
  function global(rateLimitKey: TKey): RequestHandler {
    return async function (req: Request, res: Response, next: NextFunction) {
      if (skipGlobalLimit) return next();

      try {
        const { time, maxRequests, enabled } = await getConfig(rateLimitKey);
        const ip = getClientIP(req);
        const ipHash = hashKeyPart(ip);
        const bannedKey = `${keyPrefix}:banned:${ipHash}`;

        const banTtl = await getBanTtl(bannedKey);
        if (banTtl) {
          res.setHeader("Retry-After", String(banTtl));

          throw createError.rateLimit(
            `IP temporarily banned due to suspicious activity. Try again in ${formatRetryWait(banTtl)}`,
            {
              error: "IP temporarily banned due to suspicious activity.",
              hint: "Please contact support if you believe this is an error.",
              rawResponse: banTtl,
            },
          );
        }

        // DDoS Detection: Track rapid successive requests
        const rapidKey = `${keyPrefix}:rapid:${ipHash}`;
        const { requests: rapidCount } = await incrementRateLimitCounter(
          rapidKey,
          RAPID_WINDOW_SECONDS,
        );

        if (RAPID_ALERT_THRESHOLDS.has(rapidCount)) {
          logger.warn(
            `Rapid request threshold reached for IP ${ip}: ${rapidCount} requests in ${RAPID_WINDOW_SECONDS} seconds`,
          );
        }

        if (rapidCount > RAPID_MAX_REQUESTS) {
          await setTemporaryBan(bannedKey);
          res.setHeader("Retry-After", String(TEMPORARY_BAN_SECONDS));

          throw createError.rateLimit(
            "Suspicious activity detected. IP temporarily banned.",
            {
              error: "Suspicious activity detected. IP temporarily banned.",
              hint: "Please contact support if you believe this is an error.",
              rawResponse: rapidCount,
            },
          );
        }

        // `enabled` only gates this configurable check; the ban/rapid-DDoS
        // detection above is a fixed security floor that always runs.
        if (enabled) {
          const globalKey = `${keyPrefix}:global:${ipHash}`;
          const { requests, ttl } = await incrementRateLimitCounter(
            globalKey,
            time,
          );

          if (requests > maxRequests) {
            logger.warn(
              `Rate limit exceeded for IP ${ip}: ${requests} requests in ${time} seconds`,
            );
            throwRateLimitExceeded(res, rateLimitKey, ttl, time, requests);
          }
        }
      } catch (error) {
        return next(error);
      }
      next();
    };
  }

  return { perIp, perUserAndIp, global };
}
