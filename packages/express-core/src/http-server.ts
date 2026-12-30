import type { Server } from "node:http";
import type { StartHttpServerOptions } from "./types/express-core.types";

// When requests still running are cut off, and when the process is forced to exit.
const CLOSE_ALL_CONNECTIONS_MS = 15_000;
const FORCE_EXIT_MS = 30_000;

/**
 * Starts the app and owns the process's exit:
 * - SIGTERM/SIGINT: stop accepting connections, let running requests finish,
 *   run `close` and exit 0. Requests still running after 15 s have their
 *   connections cut; after 30 s the process exits 1.
 * - An uncaught exception or unhandled rejection is logged and exits 1.
 */
export function startHttpServer({ app, port, logger, close }: StartHttpServerOptions): Server {
  const server = app.listen(port, (error?: Error) => {
    if (error) {
      logger.error(`Failed to start server: ${error.message}`);
      process.exit(1);
    }
    logger.info(`Server is running at http://localhost:${port}`);
  });

  const shutdown = (signal: string) => {
    logger.info(`${signal} received. Starting graceful shutdown...`);
    server.close(() => {
      void close().finally(() => process.exit(0));
    });
    setTimeout(() => server.closeAllConnections(), CLOSE_ALL_CONNECTIONS_MS).unref();
    setTimeout(() => process.exit(1), FORCE_EXIT_MS).unref();
  };
  process.once("SIGTERM", () => shutdown("SIGTERM"));
  process.once("SIGINT", () => shutdown("SIGINT"));

  process.on("uncaughtException", (error) => {
    logger.error("Uncaught exception:", error);
    process.exit(1);
  });
  process.on("unhandledRejection", (reason) => {
    logger.error("Unhandled rejection:", { reason });
    process.exit(1);
  });

  return server;
}
