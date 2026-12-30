import { validateEnvironment } from "@/utils/environment";

async function startServer(): Promise<void> {
  try {
    // Validate env before importing modules that read process.env at module load.
    validateEnvironment();

    const { startHttpServer } = await import("@algonyx-platform/express-core");
    const { createApp } = await import("@/app/app");
    const { serverConfig } = await import("@/config/server");
    const { closeDbPool } = await import("@/db/db");
    const { logger } = await import("@/infrastructure/monitoring/logger");
    const { redisClient } = await import("@/infrastructure/cache/redis-client");

    startHttpServer({
      app: createApp(),
      port: serverConfig.port,
      logger,
      close: async () => {
        await Promise.all([closeDbPool(), redisClient.quit()]);
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`Failed to start server: ${message}\n`);
    process.exit(1);
  }
}

startServer();
