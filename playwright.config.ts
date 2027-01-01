import { defineConfig } from "@playwright/test";
import { loadTestEnvironment } from "./tests/helpers/test-environment";

const { backendUrl, frontendUrl, serverLog } = loadTestEnvironment();

export default defineConfig({
  reporter: "list",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  projects: [
    {
      name: "integration",
      testDir: "./apps/auth-backend/src",
      testMatch: "**/tests/integration/*.integration.test.ts",
    },
    {
      name: "api",
      testDir: "./apps/auth-backend/src",
      testMatch: "**/tests/api/*.api.test.ts",
      use: { baseURL: backendUrl },
    },
    {
      name: "e2e",
      testDir: "./apps/auth-frontend/e2e",
      testMatch: "**/*.e2e.spec.ts",
      // `channel`: the Chrome installed on this computer, so there is no browser to download.
      use: { baseURL: frontendUrl, channel: "chrome", trace: "retain-on-failure" },
    },
  ],
  webServer: [
    {
      // The log goes to a file, so a test can check that it holds no secrets.
      command: `node dist/server.js > "${serverLog}" 2>&1`,
      cwd: "./apps/auth-backend",
      port: Number(new URL(backendUrl).port),
    },
    {
      command: `pnpm exec next start --port ${new URL(frontendUrl).port}`,
      cwd: "./apps/auth-frontend",
      port: Number(new URL(frontendUrl).port),
      env: { NODE_ENV: "production" },
    },
  ],
});
