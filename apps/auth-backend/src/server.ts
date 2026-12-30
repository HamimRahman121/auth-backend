import { validateEnvironment } from "@/utils/environment";

// When requests still running are cut off, and when the process is forced to exit.
const SHUTDOWN_CLOSE_ALL_CONNECTIONS_MS = 15_000;
const SHUTDOWN_FORCE_EXIT_MS = 30_000;

async function startServer(): Promise<void> {
  try {
    // Validate env before importing modules that read process.env at module load.
    validateEnvironment();

    const { createApp } = await import("@/app/app");
    const { serverConfig } = await import("@/config/server");
    const { pool } = await import("@/db/client");

    const server = createApp().listen(serverConfig.port, (error) => {
      if (error) {
        console.error("Failed to start server:", error.message);
        process.exit(1);
      }
      console.log(`Server is running at http://localhost:${serverConfig.port}`);
    });

    // Finish the requests in progress, close the database, then exit.
    const shutdown = () => {
      server.close(() => {
        void pool.end().finally(() => process.exit(0));
      });
      setTimeout(() => server.closeAllConnections(), SHUTDOWN_CLOSE_ALL_CONNECTIONS_MS).unref();
      setTimeout(() => process.exit(1), SHUTDOWN_FORCE_EXIT_MS).unref();
    };
    process.once("SIGTERM", shutdown);
    process.once("SIGINT", shutdown);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`Failed to start server: ${message}\n`);
    process.exit(1);
  }
}

// Start the application
startServer();