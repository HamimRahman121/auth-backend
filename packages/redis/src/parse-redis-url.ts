import type { RedisConnectionConfig } from "./types/redis.types";

/**
 * Splits a `REDIS_URL` into the fields ioredis takes. Throws on a URL that is
 * not parseable, so a mistyped value fails at startup instead of at first use.
 * The username `default` is Redis's own placeholder and is dropped.
 */
export const parseRedisUrl = (redisUrl: string): RedisConnectionConfig => {
  const url = new URL(redisUrl);
  return {
    host: url.hostname,
    port: parseInt(url.port || "6379", 10),
    password: url.password || undefined,
    username: url.username && url.username !== "default" ? url.username : undefined,
  };
};
