import type { RequestHandler } from "express";
import type { CoreLogger } from "./express-core.types";

/**
 * Where counters and bans are kept. `RedisCache` from @algonyx-platform/redis
 * fits. While `isRedisConnected()` is false the limiter counts in memory.
 */
export interface RateLimitStore {
  isRedisConnected(): boolean;
  /** Adds one and returns the new count; 0 or less when it failed. */
  increment(key: string): Promise<number>;
  expire(key: string, seconds: number): Promise<void>;
  /** Seconds left; 0 or less when the key has none. */
  ttl(key: string): Promise<number>;
  get(key: string): Promise<unknown>;
  set(key: string, value: unknown, expirationInSeconds?: number): Promise<void>;
}

/** One limit, as the app stores it. */
export interface RateLimitConfig {
  /** Window length in seconds. */
  time: number;
  /** Requests allowed per window. */
  maxRequests: number;
  /** When false the limit is not checked (the global DDoS floor still is). */
  enabled: boolean;
}

/** The fixed DDoS floor of the global limiter: too many requests in a short window bans the IP. */
export interface DdosProtectionSettings {
  rapidWindowSeconds: number;
  rapidMaxRequests: number;
  banDurationSeconds: number;
}

export interface CreateRateLimiterOptions<TKey extends string> {
  store: RateLimitStore;
  logger: CoreLogger;
  /** The limit for a key; read on every request, so changes apply at once. */
  getConfig: (key: TKey) => Promise<RateLimitConfig>;
  /** The 429 message for a key, given the wait in seconds. */
  buildExceededMessage: (key: TKey, retryAfterSeconds: number) => string;
  /** The wait in words ("15 minutes"), for the ban message. */
  formatRetryWait: (seconds: number) => string;
  ddos: DdosProtectionSettings;
  /** Let every request through the global limiter (local development). */
  skipGlobalLimit?: boolean;
  /** First part of every store key. Default "rate-limit". */
  keyPrefix?: string;
}

/**
 * Which body field(s) the per-user key is scoped to. A route-wiring decision,
 * set at the call site.
 */
export interface RateLimitIdentityOptions {
  /** Whether the key includes the body's email. */
  checkEmail?: boolean;
  /** The other body fields the key includes. */
  identityBodyFields?: string[];
}

export interface RateLimitCounter {
  /** Requests counted in the current window. */
  requests: number;
  /** Seconds left in the current window. */
  ttl: number;
}

export interface RateLimiter<TKey extends string> {
  /** Limits each client IP. */
  perIp(key: TKey): RequestHandler;
  /** Limits each route + IP + identity (body email/fields, else signed-in user). */
  perUserAndIp(key: TKey, identity?: RateLimitIdentityOptions): RequestHandler;
  /** The app-wide limit per IP, with the DDoS ban in front of it. */
  global(key: TKey): RequestHandler;
}
