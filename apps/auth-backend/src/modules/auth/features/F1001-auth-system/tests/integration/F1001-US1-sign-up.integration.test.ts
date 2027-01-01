import { hashToken } from "@algonyx-platform/auth";
import { expect } from "@playwright/test";
import { createLink, createUser, EXPIRED, PASSWORD } from "@tests/factories/user.factory";
import { test } from "@tests/fixtures/test";
import { findUserByEmail, readAccount } from "@tests/helpers/database";
import { readConfirmationLink, readEmails } from "@tests/helpers/mailbox";
import { passwordMatches } from "@tests/helpers/password";
import { runTogether } from "@tests/helpers/run-together";
import { checkLinkService } from "../../services/check-link.service";
import { confirmEmailService } from "../../services/confirm-email.service";
import { signUpService } from "../../services/sign-up.service";

const NEW_PASSWORD = "Rainy-River8";
const WARNING = "The password of this account was changed. If you did not do this, do not confirm.";
const BAD_LINK = { statusCode: 400, message: "Invalid or expired link." };

const signUpInput = (email: string, password = PASSWORD, name = "Rahim Uddin") => ({
  name,
  email,
  password,
  confirmPassword: password,
});

test.describe("F1001 US-1 Sign up (integration)", () => {
  test("F1001-TC-1101 (F1001-AC-3): Sign up: new email gets a Pending account and a 30-minute link", async ({
    newEmail,
  }) => {
    // 1. CREATE the data
    const email = newEmail();

    // 2. RUN the service
    const result = await signUpService(signUpInput(email));

    // 3. CHECK the reply
    expect(result).toEqual({ email, expiresInMinutes: 30 });

    // 4. CHECK the database and the mailbox
    const { user, links } = await readAccount(email);
    expect(user).toMatchObject({ name: "Rahim Uddin", status: "Pending", emailVerifiedAt: null });
    expect(user!.passwordHash).toMatch(/^\$argon2id\$/);
    expect(await passwordMatches(PASSWORD, user!.passwordHash)).toBe(true);

    const emails = await readEmails(email);
    expect(emails).toHaveLength(1);
    expect(emails[0]).not.toContain(WARNING);

    const { token } = await readConfirmationLink(email);
    expect(links).toHaveLength(1);
    const [link] = links;
    expect(link).toMatchObject({ tokenHash: hashToken(token), usedAt: null, invalidatedAt: null });
    expect(link!.expiresAt.getTime() - link!.createdAt.getTime()).toBe(30 * 60 * 1000);
  });

  test("F1001-TC-1102 (F1001-AC-3): Sign up: Active email is refused with a right or wrong password", async ({
    newEmail,
  }) => {
    // 1. CREATE the data
    const email = newEmail();
    await createUser(email, "Active");
    const before = await readAccount(email);

    for (const password of [PASSWORD, NEW_PASSWORD]) {
      // 2. RUN the service
      const signUp = signUpService(signUpInput(email, password));

      // 3. CHECK the reply
      await expect(signUp).rejects.toMatchObject({
        statusCode: 409,
        message: "Account already exists. Please sign in.",
      });
    }

    // 4. CHECK the database and the mailbox
    expect(await readAccount(email)).toEqual(before);
    expect(await readEmails(email)).toEqual([]);
  });

  test("F1001-TC-1103 (F1001-AC-7): Sign up again: same password saves the new name and replaces the link", async ({
    newEmail,
  }) => {
    // 1. CREATE the data
    const email = newEmail();
    const { id, passwordHash } = await createUser(email, "Pending");
    await createLink(id);

    // 2. RUN the service
    const result = await signUpService(signUpInput(email));

    // 3. CHECK the reply
    expect(result).toEqual({ email, expiresInMinutes: 30 });

    // 4. CHECK the database and the mailbox
    const { user, links } = await readAccount(email);
    expect(user).toMatchObject({ id, name: "Rahim Uddin", status: "Pending", passwordHash });
    const { token } = await readConfirmationLink(email);
    expect(links).toHaveLength(2);
    expect(links[0]!.invalidatedAt).toBeInstanceOf(Date);
    expect(links[1]).toMatchObject({ tokenHash: hashToken(token), invalidatedAt: null });
    expect((await readEmails(email))[0]).not.toContain(WARNING);
  });

  test("F1001-TC-1104 (F1001-AC-7): Sign up again: new password replaces the old one and the email warns", async ({
    newEmail,
  }) => {
    // 1. CREATE the data
    const email = newEmail();
    await createUser(email, "Pending");

    // 2. RUN the service
    const result = await signUpService(signUpInput(email, NEW_PASSWORD));

    // 3. CHECK the reply
    expect(result).toEqual({ email, expiresInMinutes: 30 });

    // 4. CHECK the database and the mailbox
    const user = await findUserByEmail(email);
    expect(user!.status).toBe("Pending");
    expect(await passwordMatches(NEW_PASSWORD, user!.passwordHash)).toBe(true);
    expect(await passwordMatches(PASSWORD, user!.passwordHash)).toBe(false);
    expect((await readEmails(email))[0]).toContain(WARNING);
  });

  test("F1001-TC-1105 (F1001-AC-7): Sign up twice at once: one account with one working link", async ({
    newEmail,
  }) => {
    // 1. CREATE the data
    const email = newEmail();

    // 2. RUN the service
    const lock = {
      query: "insert into users (name, email, password_hash) values ('Lock', $1, 'none')",
      values: [email],
    };
    const signUp = () => signUpService(signUpInput(email));
    const results = await runTogether(lock, [signUp, signUp]);

    // 3. CHECK the reply
    const accepted = { status: "fulfilled", value: { email, expiresInMinutes: 30 } };
    expect(results).toEqual([accepted, accepted]);

    // 4. CHECK the database
    const { user, links } = await readAccount(email);
    expect(user!.status).toBe("Pending");
    expect(links).toHaveLength(2);
    expect(links.filter((link) => link.invalidatedAt === null)).toHaveLength(1);
  });

  test("F1001-TC-1106 (F1001-AC-4): Open link: opening it twice does not use it up", async ({
    newEmail,
  }) => {
    // 1. CREATE the data
    const email = newEmail();
    const user = await createUser(email, "Pending");
    const token = await createLink(user.id);
    const before = await readAccount(email);

    for (let opened = 1; opened <= 2; opened++) {
      // 2. RUN the service
      const result = await checkLinkService({ token });

      // 3. CHECK the reply
      expect(result).toEqual({ valid: true });
    }

    // 4. CHECK the database
    expect(await readAccount(email)).toEqual(before);
  });

  test("F1001-TC-1107 (F1001-AC-4): Open link: expired link is refused", async ({ newEmail }) => {
    // 1. CREATE the data
    const user = await createUser(newEmail(), "Pending");
    const token = await createLink(user.id, EXPIRED);

    // 2. RUN the service
    const check = checkLinkService({ token });

    // 3. CHECK the reply
    await expect(check).rejects.toMatchObject(BAD_LINK);
  });

  test("F1001-TC-1108 (F1001-AC-6): Open link: unknown, replaced and used links get the same error", async ({
    newEmail,
  }) => {
    // 1. CREATE the data
    const pending = await createUser(newEmail(), "Pending");
    const tokens = {
      unknown: "x".repeat(43),
      replaced: await createLink(pending.id, { invalidatedAt: new Date() }),
      used: await createLink(pending.id, { usedAt: new Date() }),
    };

    for (const [kind, token] of Object.entries(tokens)) {
      // 2. RUN the service
      const check = checkLinkService({ token });

      // 3. CHECK the reply
      await expect(check, kind).rejects.toMatchObject(BAD_LINK);
    }
  });

  test("F1001-TC-1109 (F1001-AC-4): Confirm email: account becomes Active and the link is used", async ({
    newEmail,
  }) => {
    // 1. CREATE the data
    const email = newEmail();
    const { id } = await createUser(email, "Pending");
    const token = await createLink(id);

    // 2. RUN the service
    const result = await confirmEmailService({ token });

    // 3. CHECK the reply
    expect(result).toEqual({ status: "Active" });

    // 4. CHECK the database
    const { user, links } = await readAccount(email);
    expect(user!.status).toBe("Active");
    expect(user!.emailVerifiedAt).toBeInstanceOf(Date);
    expect(links[0]!.usedAt).toBeInstanceOf(Date);
  });

  test("F1001-TC-1110 (F1001-AC-4): Confirm email: second try with the same link is refused", async ({
    newEmail,
  }) => {
    // 1. CREATE the data
    const email = newEmail();
    const user = await createUser(email, "Pending");
    const token = await createLink(user.id);
    await confirmEmailService({ token });
    const before = await readAccount(email);

    // 2. RUN the service
    const confirm = confirmEmailService({ token });

    // 3. CHECK the reply
    await expect(confirm).rejects.toMatchObject(BAD_LINK);

    // 4. CHECK the database
    expect(await readAccount(email)).toEqual(before);
  });

  test("F1001-TC-1111 (F1001-AC-4): Confirm email twice at once: only one succeeds", async ({
    newEmail,
  }) => {
    // 1. CREATE the data
    const email = newEmail();
    const user = await createUser(email, "Pending");
    const token = await createLink(user.id);

    // 2. RUN the service
    const lock = { query: "select id from users where id = $1 for update", values: [user.id] };
    const confirm = () => confirmEmailService({ token });
    const results = await runTogether(lock, [confirm, confirm]);

    // 3. CHECK the reply
    const succeeded = results.filter((result) => result.status === "fulfilled");
    const refused = results.filter((result) => result.status === "rejected");
    expect(succeeded).toHaveLength(1);
    expect(refused).toHaveLength(1);
    expect(refused[0]!.reason).toMatchObject(BAD_LINK);

    // 4. CHECK the database
    expect((await findUserByEmail(email))!.status).toBe("Active");
  });

  test("F1001-TC-1112 (F1001-AC-4): Confirm email: expired link is refused and the account stays Pending", async ({
    newEmail,
  }) => {
    // 1. CREATE the data
    const email = newEmail();
    const user = await createUser(email, "Pending");
    const token = await createLink(user.id, EXPIRED);
    const before = await readAccount(email);

    // 2. RUN the service
    const confirm = confirmEmailService({ token });

    // 3. CHECK the reply
    await expect(confirm).rejects.toMatchObject(BAD_LINK);

    // 4. CHECK the database
    expect(await readAccount(email)).toEqual(before);
  });

  test("F1001-TC-1113 (F1001-AC-6): Confirm email: replaced link is refused and the newest one works", async ({
    newEmail,
  }) => {
    // 1. CREATE the data
    const email = newEmail();
    const user = await createUser(email, "Pending");
    const oldToken = await createLink(user.id);
    await signUpService(signUpInput(email));
    const { token: newToken } = await readConfirmationLink(email);

    // 2. RUN the service with the old link
    const confirmOld = confirmEmailService({ token: oldToken });

    // 3. CHECK the reply, and that the account is still Pending
    await expect(confirmOld).rejects.toMatchObject(BAD_LINK);
    expect((await findUserByEmail(email))!.status).toBe("Pending");

    // The newest link still works.
    expect(await confirmEmailService({ token: newToken })).toEqual({ status: "Active" });

    // 4. CHECK the database
    expect((await findUserByEmail(email))!.status).toBe("Active");
  });
});
