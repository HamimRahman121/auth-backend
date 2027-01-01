import { randomInt, randomUUID } from "node:crypto";
import { test as base } from "@playwright/test";
import { closeSharedConnections, deleteUsers } from "../helpers/database";

interface TestFixtures {
  /**
   * Makes an email nobody else uses; its account is deleted after the test.
   * `localLength` is the length of the part before the @.
   */
  newEmail: (options?: { localLength?: number }) => string;
}

export const test = base.extend<TestFixtures, { sharedConnections: void }>({
  sharedConnections: [
    async ({}, use) => {
      await use();
      await closeSharedConnections();
    },
    { scope: "worker", auto: true },
  ],

  newEmail: async ({}, use) => {
    const emails: string[] = [];
    await use(({ localLength = 0 } = {}) => {
      const email = `${`f1001-temp-${randomUUID()}`.padEnd(localLength, "x")}@test.com`;
      emails.push(email);
      return email;
    });
    await deleteUsers(emails);
  },

  // Each test comes from its own IP address, so no test uses up the rate limit of another.
  extraHTTPHeaders: async ({}, use) => {
    await use({ "X-Forwarded-For": `10.${randomInt(256)}.${randomInt(256)}.${randomInt(256)}` });
  },
});
