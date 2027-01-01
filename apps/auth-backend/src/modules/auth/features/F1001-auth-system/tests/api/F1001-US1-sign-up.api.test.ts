import { readFile } from "node:fs/promises";
import { type APIRequestContext, expect } from "@playwright/test";
import { createLink, createUser, PASSWORD } from "@tests/factories/user.factory";
import { test } from "@tests/fixtures/test";
import { csrfHeaders } from "@tests/helpers/csrf";
import { findUserByEmail, readAccount } from "@tests/helpers/database";
import { readConfirmationLink, readEmails } from "@tests/helpers/mailbox";
import { testSetting } from "@tests/helpers/test-environment";

const SIGN_UP = "/api/auth/v1/signup";
const VERIFY_EMAIL = "/api/auth/v1/verify-email";

/** The headers of a POST that does not come from our own site. */
const OTHER_WEBSITES: Record<string, string>[] = [{ Origin: "https://other-site.test" }, {}];

const WEAK_PASSWORD = "Password doesn't meet requirements.";
const INVALID_EMAIL = "Invalid email address.";
const BLOCKED = { success: false, message: "Request blocked.", data: {} };
const INVALID_REQUEST = { success: false, message: "Invalid request.", data: {} };
const BAD_LINK = { success: false, message: "Invalid or expired link.", data: {} };

const signUpBody = (email: string, password = PASSWORD) => ({
  name: "Rahim Uddin",
  email,
  password,
  confirmPassword: password,
});

/** Sends a POST the way our own site does. A string is sent as it is, not as JSON. */
const post = (request: APIRequestContext, url: string, data: object | string) =>
  request.post(url, {
    headers: { ...csrfHeaders(), "Content-Type": "application/json" },
    data: typeof data === "string" ? Buffer.from(data) : data,
  });

const accepted = (email: string) => ({
  success: true,
  message: "Check your email for a verification link.",
  data: { email, expiresInMinutes: 30 },
});

test.describe("F1001 US-1 Sign up (API)", () => {
  test("F1001-TC-2101 (F1001-AC-3): Sign up: new email is accepted and no secret is sent back", async ({
    request,
    newEmail,
  }) => {
    // 1. CREATE the data
    const email = newEmail();

    // 2. SEND the request
    const response = await post(request, SIGN_UP, signUpBody(email));

    // 3. CHECK the reply: exactly this body, so no password, hash or token is in it
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual(accepted(email));
    expect(response.headers()["set-cookie"]).toBeUndefined();

    // 4. CHECK the database
    expect((await findUserByEmail(email))!.status).toBe("Pending");
  });

  test("F1001-TC-2102 (F1001-AC-7): Sign up again: Pending email gets the same reply as a new one", async ({
    request,
    newEmail,
  }) => {
    // 1. CREATE the data
    const email = newEmail();
    await createUser(email, "Pending");

    // 2. SEND the request
    const response = await post(request, SIGN_UP, signUpBody(email, "Rainy-River8"));

    // 3. CHECK the reply
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual(accepted(email));

    // 4. CHECK the database
    expect((await findUserByEmail(email))!.name).toBe("Rahim Uddin");
  });

  test("F1001-TC-2103 (F1001-AC-1): Sign up: every wrong field gets its own message", async ({
    request,
    newEmail,
  }) => {
    // 1. CREATE the data
    const email = newEmail();
    const wrongEmail = email.replace("@", "");

    // 2. SEND the request: all fields wrong, then all but the email
    const fields = { name: " ", password: "sunny", confirmPassword: "other" };
    const allWrong = await post(request, SIGN_UP, { ...fields, email: wrongEmail });
    const emailRight = await post(request, SIGN_UP, { ...fields, email });

    // 3. CHECK the reply
    const errors = {
      name: "Please enter your name.",
      password: WEAK_PASSWORD,
      confirmPassword: "Passwords don't match.",
    };
    expect(allWrong.status()).toBe(422);
    expect(await allWrong.json()).toEqual({
      success: false,
      message: "Please enter your name.",
      data: { errors: { ...errors, email: INVALID_EMAIL } },
    });
    expect(emailRight.status()).toBe(422);
    expect((await emailRight.json()).data).toEqual({ errors });

    // 4. CHECK the database and the mailbox
    expect(await findUserByEmail(email)).toBeUndefined();
    expect(await readEmails(email)).toEqual([]);
  });

  test("F1001-TC-2104 (F1001-AC-1): Sign up: values on the limit are accepted, values past it are refused", async ({
    request,
    newEmail,
  }) => {
    // 1. CREATE the data
    const longName = "n".repeat(100);
    const longPassword = `Aa1${"x".repeat(125)}`;
    const onTheLimit = [
      { ...signUpBody(newEmail({ localLength: 64 }), longPassword), name: longName },
      signUpBody(newEmail(), "Abcdef12"),
    ];
    const pastTheLimit = [
      {
        body: { ...signUpBody(newEmail()), name: `${longName}n` },
        errors: { name: "Name must be 100 characters or less." },
      },
      { body: signUpBody(newEmail({ localLength: 65 })), errors: { email: INVALID_EMAIL } },
      ...[
        "Abcdef1", // 7 characters
        `${longPassword}x`, // 129 characters
        "SUNNY-LAKE7", // no lowercase letter
        "sunny-lake7", // no uppercase letter
        "Sunny-Lake", // no number
      ].map((password) => ({
        body: signUpBody(newEmail(), password),
        errors: { password: WEAK_PASSWORD },
      })),
    ];

    for (const body of onTheLimit) {
      // 2. SEND the request
      const response = await post(request, SIGN_UP, body);

      // 3. CHECK the reply
      expect(response.status()).toBe(200);

      // 4. CHECK the database
      expect((await findUserByEmail(body.email))!.name).toBe(body.name);
    }

    for (const { body, errors } of pastTheLimit) {
      const sent = JSON.stringify(body);
      // 2. SEND the request
      const response = await post(request, SIGN_UP, body);

      // 3. CHECK the reply
      expect(response.status(), sent).toBe(422);
      expect((await response.json()).data, sent).toEqual({ errors });

      // 4. CHECK the database
      expect(await findUserByEmail(body.email), sent).toBeUndefined();
    }
  });

  test("F1001-TC-2105 (F1001-AC-24): Sign up: unknown field and wrong type are refused", async ({
    request,
    newEmail,
  }) => {
    // 1. CREATE the data
    const email = newEmail();
    const cases = [
      { extra: { role: "admin" }, errors: { role: "Unknown field." } },
      { extra: { name: ["Rahim"] }, errors: { name: "Invalid request." } },
    ];

    for (const { extra, errors } of cases) {
      // 2. SEND the request
      const response = await post(request, SIGN_UP, { ...signUpBody(email), ...extra });

      // 3. CHECK the reply
      expect(response.status()).toBe(422);
      expect(await response.json()).toEqual({ ...INVALID_REQUEST, data: { errors } });
    }

    // 4. CHECK the database
    expect(await findUserByEmail(email)).toBeUndefined();
  });

  test("F1001-TC-2106 (F1001-AC-24): Sign up: broken JSON and a too large body are refused", async ({
    request,
    newEmail,
  }) => {
    // 1. CREATE the data
    const email = newEmail();
    const brokenJson = JSON.stringify(signUpBody(email)).slice(0, -1);
    const tooLarge = { ...signUpBody(email), name: "n".repeat(11_000) };

    // 2. SEND the request
    const brokenResponse = await post(request, SIGN_UP, brokenJson);
    const tooLargeResponse = await post(request, SIGN_UP, tooLarge);

    // 3. CHECK the reply
    expect(brokenResponse.status()).toBe(400);
    expect(await brokenResponse.json()).toEqual(INVALID_REQUEST);
    expect(tooLargeResponse.status()).toBe(413);
    expect(await tooLargeResponse.json()).toEqual(INVALID_REQUEST);

    // 4. CHECK the database
    expect(await findUserByEmail(email)).toBeUndefined();
  });

  test("F1001-TC-2107 (F1001-AC-3): Sign up: Active email gets a conflict", async ({
    request,
    newEmail,
  }) => {
    // 1. CREATE the data
    const email = newEmail();
    await createUser(email, "Active");
    const before = await readAccount(email);

    // 2. SEND the request
    const response = await post(request, SIGN_UP, signUpBody(email));

    // 3. CHECK the reply
    expect(response.status()).toBe(409);
    expect(await response.json()).toEqual({
      success: false,
      message: "Account already exists. Please sign in.",
      data: {},
    });

    // 4. CHECK the database
    expect(await readAccount(email)).toEqual(before);
  });

  test("F1001-TC-2108 (F1001-AC-2): Sign up: request from another website is blocked", async ({
    request,
    newEmail,
  }) => {
    // 1. CREATE the data
    const email = newEmail();

    for (const headers of OTHER_WEBSITES) {
      // 2. SEND the request
      const response = await request.post(SIGN_UP, { headers, data: signUpBody(email) });

      // 3. CHECK the reply
      expect(response.status()).toBe(403);
      expect(await response.json()).toEqual(BLOCKED);
    }

    // 4. CHECK the database and the mailbox
    expect(await findUserByEmail(email)).toBeUndefined();
    expect(await readEmails(email)).toEqual([]);
  });

  // The FRD and TDD give no limit, so there is no AC: 3 per 10 minutes comes from rate-limits.ts.
  test("F1001-TC-2109 (no AC): Sign up: fourth try in 10 minutes is refused", async ({
    request,
    newEmail,
  }) => {
    // 1. CREATE the data
    const email = newEmail();
    for (let attempt = 1; attempt <= 3; attempt++) {
      expect((await post(request, SIGN_UP, signUpBody(email))).status()).toBe(200);
    }
    const before = await readAccount(email);

    // 2. SEND the request
    const response = await post(request, SIGN_UP, signUpBody(email));

    // 3. CHECK the reply
    expect(response.status()).toBe(429);
    expect(await response.json()).toEqual({
      success: false,
      message: "Too many attempts. Try again in 10 minutes",
      data: {},
    });
    expect(Number(response.headers()["retry-after"])).toBeGreaterThan(540);

    // 4. CHECK the database
    expect(await readAccount(email)).toEqual(before);
  });
});

test.describe("F1001 US-1 Confirm email (API)", () => {
  test("F1001-TC-2110 (F1001-AC-4): Open link: working link is valid", async ({
    request,
    newEmail,
  }) => {
    // 1. CREATE the data
    const email = newEmail();
    const user = await createUser(email, "Pending");
    const token = await createLink(user.id);
    const before = await readAccount(email);

    // 2. SEND the request
    const response = await request.get(VERIFY_EMAIL, { params: { token } });

    // 3. CHECK the reply
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({
      success: true,
      message: "Valid link.",
      data: { valid: true },
    });

    // 4. CHECK the database
    expect(await readAccount(email)).toEqual(before);
  });

  test("F1001-TC-2111 (F1001-AC-6): Open link: mistyped, empty and repeated tokens get the same reply", async ({
    request,
  }) => {
    for (const query of ["token=wrong", "token=", "token=a&token=b"]) {
      // 2. SEND the request
      const response = await request.get(`${VERIFY_EMAIL}?${query}`);

      // 3. CHECK the reply
      expect(response.status(), query).toBe(400);
      expect(await response.json(), query).toEqual(BAD_LINK);
    }
  });

  test("F1001-TC-2112 (F1001-AC-4): Confirm email: working link makes the account Active", async ({
    request,
    newEmail,
  }) => {
    // 1. CREATE the data
    const email = newEmail();
    const user = await createUser(email, "Pending");
    const token = await createLink(user.id);

    // 2. SEND the request
    const response = await post(request, VERIFY_EMAIL, { token });

    // 3. CHECK the reply
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({
      success: true,
      message: "Email verified.",
      data: { status: "Active" },
    });

    // 4. CHECK the database
    expect((await findUserByEmail(email))!.status).toBe("Active");
  });

  test("F1001-TC-2113 (F1001-AC-6): Confirm email: mistyped token is refused", async ({
    request,
    newEmail,
  }) => {
    // 1. CREATE the data
    const email = newEmail();
    const user = await createUser(email, "Pending");
    const token = await createLink(user.id);
    const before = await readAccount(email);

    // 2. SEND the request
    const response = await post(request, VERIFY_EMAIL, { token: token.slice(1) });

    // 3. CHECK the reply
    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual(BAD_LINK);

    // 4. CHECK the database
    expect(await readAccount(email)).toEqual(before);
  });

  test("F1001-TC-2114 (F1001-AC-2): Confirm email: request from another website is blocked", async ({
    request,
    newEmail,
  }) => {
    // 1. CREATE the data
    const email = newEmail();
    const user = await createUser(email, "Pending");
    const token = await createLink(user.id);
    const before = await readAccount(email);

    for (const headers of OTHER_WEBSITES) {
      // 2. SEND the request
      const response = await request.post(VERIFY_EMAIL, { headers, data: { token } });

      // 3. CHECK the reply
      expect(response.status()).toBe(403);
      expect(await response.json()).toEqual(BLOCKED);
    }

    // 4. CHECK the database
    expect(await readAccount(email)).toEqual(before);
  });

  // No AC, for the same reason as TC-2109.
  test("F1001-TC-2115 (no AC): Open link and confirm: fourth try in 10 minutes is refused", async ({
    request,
    newEmail,
  }) => {
    // 1. CREATE the data
    const email = newEmail();
    const user = await createUser(email, "Pending");
    const token = await createLink(user.id);
    const before = await readAccount(email);
    const open = (value: string) => request.get(VERIFY_EMAIL, { params: { token: value } });
    const confirm = (value: string) => post(request, VERIFY_EMAIL, { token: value });

    for (const send of [open, confirm]) {
      for (let attempt = 1; attempt <= 3; attempt++) {
        expect((await send("wrong")).status()).toBe(400);
      }

      // 2. SEND the request, this time with a working link
      const response = await send(token);

      // 3. CHECK the reply
      expect(response.status()).toBe(429);
      expect((await response.json()).message).toBe("Too many attempts. Try again in 10 minutes");
    }

    // 4. CHECK the database
    expect(await readAccount(email)).toEqual(before);
  });

  test("F1001-TC-2116 (F1001-AC-24): Server log: holds no password, hash or link", async ({
    request,
    newEmail,
  }) => {
    // 1. CREATE the data
    const email = newEmail();
    const password = `Secret-Lake7-${email}`;
    const body = signUpBody(email, password);

    // 2. SEND requests that succeed and requests that end up in the log as errors
    await post(request, SIGN_UP, body);
    const { token } = await readConfirmationLink(email);
    const { user, links } = await readAccount(email);
    await post(request, SIGN_UP, { ...body, confirmPassword: "other" });
    await post(request, SIGN_UP, JSON.stringify(body).slice(0, -1));
    await post(request, VERIFY_EMAIL, { token });
    await post(request, VERIFY_EMAIL, { token });
    await request.get(VERIFY_EMAIL, { params: { token } });
    await post(request, SIGN_UP, body);

    // 3. CHECK the log: the refused requests are in it, the secrets are not
    const readLog = () => readFile(testSetting("TEST_SERVER_LOG"), "utf8");
    await expect.poll(readLog).toContain("Account already exists. Please sign in.");
    const log = await readLog();
    expect(log).toContain("Invalid or expired link.");
    for (const secret of [password, token, user!.passwordHash, links[0]!.tokenHash]) {
      expect(log.includes(secret)).toBe(false);
    }
  });
});
