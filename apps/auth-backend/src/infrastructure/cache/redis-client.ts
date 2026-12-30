import { RedisCache } from "@algonyx-platform/redis";
import { redisConfig } from "@/config/server";
import { logger } from "@/infrastructure/monitoring/logger";

/** The app's Redis. While it is down, commands are skipped and nothing throws. */
export const redisClient = new RedisCache({
  url: redisConfig.url,
  keyPrefix: "auth:",
  logger,
});
