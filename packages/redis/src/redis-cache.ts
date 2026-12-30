import { connectRedisClient, createRedisClient } from "./create-redis-client";
import type { CreateRedisClientOptions, RedisClient, RedisLogger } from "./types/redis.types";

const SILENT_LOGGER: RedisLogger = {
  info: () => undefined,
  warn: () => undefined,
  error: () => undefined,
};

/**
 * Redis commands that never break the caller: while Redis is down a command is
 * skipped (logged) and returns its "nothing" value, and a failing command is
 * logged instead of thrown, except `set`, which rethrows. Values given to
 * `set`/`get` are JSON. The connection opens on construction.
 */
export class RedisCache {
  private readonly client: RedisClient;
  private isConnected = false;
  private readonly logger: RedisLogger;

  constructor(options: CreateRedisClientOptions) {
    this.logger = options.logger ?? SILENT_LOGGER;
    this.client = createRedisClient({
      ...options,
      logger: this.logger,
      // Don't throw from the error event; each operation handles its own failure.
      onConnectionChange: (isConnected) => {
        this.isConnected = isConnected;
        options.onConnectionChange?.(isConnected);
      },
    });

    // Never throws: the app keeps running without Redis.
    void connectRedisClient(this.client, this.logger);
  }

  async set(
    key: string,
    value: unknown,
    expirationInSeconds?: number,
  ): Promise<void> {
    if (!this.isConnected) {
      this.logger.warn("Redis not connected, skipping set operation");
      return;
    }

    try {
      const stringValue = JSON.stringify(value);
      if (expirationInSeconds) {
        await this.client.set(key, stringValue, "EX", expirationInSeconds);
      } else {
        await this.client.set(key, stringValue);
      }
    } catch (error) {
      this.logger.error("Redis set operation failed:", error);
      throw error;
    }
  }

  async get(key: string): Promise<unknown> {
    if (!this.isConnected) {
      this.logger.warn("Redis not connected, returning null for get operation");
      return null;
    }

    try {
      const value = await this.client.get(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      this.logger.error("Redis get operation failed:", error);
      return null; // Return null instead of throwing
    }
  }

  async increment(key: string): Promise<number> {
    if (!this.isConnected) {
      this.logger.warn("Redis not connected, returning 0 for increment operation");
      return 0;
    }

    try {
      return await this.client.incr(key);
    } catch (error) {
      this.logger.error("Redis increment operation failed:", error);
      return 0;
    }
  }

  async expire(key: string, expirationInSeconds: number): Promise<void> {
    if (!this.isConnected) {
      this.logger.warn("Redis not connected, skipping expire operation");
      return;
    }

    try {
      await this.client.expire(key, expirationInSeconds);
    } catch (error) {
      this.logger.error("Redis expire operation failed:", error);
    }
  }

  async ttl(key: string): Promise<number> {
    if (!this.isConnected) {
      this.logger.warn("Redis not connected, returning -1 for TTL operation");
      return -1;
    }

    try {
      return await this.client.ttl(key);
    } catch (error) {
      this.logger.error("Redis TTL operation failed:", error);
      return -1;
    }
  }

  isRedisConnected(): boolean {
    return this.isConnected;
  }

  /**
   * Closes the connection after the replies to commands already sent arrive
   * (QUIT), unlike disconnect(), which drops them. Used on shutdown
   * Does nothing when already closed.
   */
  async quit(): Promise<void> {
    if (this.client.status === "end") {
      return;
    }
    try {
      await this.client.quit();
    } catch (error) {
      this.logger.error("Redis quit failed; disconnecting instead:", error);
      this.client.disconnect();
    }
  }
}
