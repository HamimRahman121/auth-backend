import Redis from "ioredis";
import { parseRedisUrl } from "./parse-redis-url";
import type {
  CreateRedisClientOptions,
  RedisClient,
  RedisLogger,
} from "./types/redis.types";

/**
 * Builds an ioredis client with the platform's connection settings and event
 * logging. The client is lazy: nothing connects until `connectRedisClient` (or
 * the first command) runs.
 */
export const createRedisClient = ({
  url,
  logger,
  onConnectionChange,
  keyPrefix,
  connectTimeoutMs = 10_000,
  commandTimeoutMs = 5_000,
  maxRetriesPerRequest = 1,
}: CreateRedisClientOptions): RedisClient => {
  const client = new Redis({
    ...parseRedisUrl(url),
    maxRetriesPerRequest,
    ...(keyPrefix ? { keyPrefix } : {}),
    lazyConnect: true,
    connectTimeout: connectTimeoutMs,
    commandTimeout: commandTimeoutMs,
  });

  client.on("connect", () => {
    logger?.info("Redis connected successfully");
    onConnectionChange?.(true);
  });
  client.on("ready", () => logger?.info("Redis ready to receive commands"));
  client.on("error", (error) => {
    logger?.error(`Redis Client Error: ${error.message}`);
    onConnectionChange?.(false);
  });
  client.on("close", () => {
    logger?.warn("Redis connection closed");
    onConnectionChange?.(false);
  });
  client.on("reconnecting", () => logger?.info("Redis reconnecting..."));

  return client;
};

/**
 * Opens the connection. Never throws: an app must keep running without Redis,
 * so a failure is logged and each command decides what to do while it is down.
 */
export const connectRedisClient = async (
  client: RedisClient,
  logger?: RedisLogger,
): Promise<void> => {
  // "wait" is a lazy client that has not been asked to connect yet.
  if (client.status !== "wait") return;
  try {
    await client.connect();
  } catch (error) {
    logger?.error(
      `Failed to connect to Redis: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
};
