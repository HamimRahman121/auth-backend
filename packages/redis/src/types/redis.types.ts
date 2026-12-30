import type Redis from "ioredis";

export type RedisClient = Redis;

/** The part of a logger this package needs. A winston logger and `console` both fit. */
export interface RedisLogger {
  info(message: string, ...meta: unknown[]): void;
  warn(message: string, ...meta: unknown[]): void;
  error(message: string, ...meta: unknown[]): void;
}

/** What `parseRedisUrl` reads out of a `REDIS_URL`. */
export interface RedisConnectionConfig {
  host: string;
  port: number;
  password: string | undefined;
  username: string | undefined;
}

export interface CreateRedisClientOptions {
  /** A `redis://[user:password@]host[:port]` URL. */
  url: string;
  /** Where connection events are reported. Silent when left out. */
  logger?: RedisLogger;
  /** Called with `true` on connect and `false` on error or close. */
  onConnectionChange?: (isConnected: boolean) => void;
  /** Added in front of every key, so several apps can share one Redis. */
  keyPrefix?: string;
  /** Default 10000. */
  connectTimeoutMs?: number;
  /** Default 5000. */
  commandTimeoutMs?: number;
  /** Default 1. */
  maxRetriesPerRequest?: number;
}
