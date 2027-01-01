import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { parseEnv } from "node:util";

/** A setting from `.env.test`. */
export function testSetting(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is missing in .env.test`);
  return value;
}

/** Loads `.env.test` over any other setting, and stops when its database is not a test one. */
export function loadTestEnvironment() {
  const file = path.join(__dirname, "../../.env.test");
  Object.assign(process.env, parseEnv(readFileSync(file, "utf8")));

  const database = new URL(testSetting("DATABASE_URL")).pathname;
  if (!database.endsWith("_test")) {
    throw new Error("DATABASE_URL in .env.test is not a test database: its name must end in _test");
  }

  process.env.TEST_SERVER_LOG = path.join(tmpdir(), "auth-test-server.log");
  return {
    backendUrl: `http://localhost:${testSetting("PORT")}`,
    frontendUrl: testSetting("ALLOWED_ORIGIN"),
    serverLog: testSetting("TEST_SERVER_LOG"),
  };
}
