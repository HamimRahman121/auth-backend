import { expect } from "@playwright/test";
import { createUser, PASSWORD } from "@tests/factories/user.factory";
import { test } from "@tests/fixtures/test";
import { findUserByEmail, readAccount } from "@tests/helpers/database";
import { readConfirmationLink } from "@tests/helpers/mailbox";
import { SignUpPage } from "../pages/SignUpPage";
import { VerifyEmailPage } from "../pages/VerifyEmailPage";

test.describe("F1001 US-1 Sign up (E2E)", () => {
  test("F1001-TC-3101 (F1001-AC-14, F1001-AC-19): Sign up and confirm: account becomes Active", async ({
    page,
    newEmail,
  }) => {
    // 1. CREATE the data
    const email = newEmail();
    const signUpPage = new SignUpPage(page);
    const verifyEmailPage = new VerifyEmailPage(page);

    // 2. ACT: sign up
    await signUpPage.open();
    await signUpPage.signUp("Rahim Uddin", email, PASSWORD);

    // 3. CHECK the screen
    await expect(signUpPage.checkYourEmail).toBeVisible();
    await expect(page.getByText(email)).toBeVisible();
    await expect(page.getByText("The link works for 30 minutes.")).toBeVisible();

    // 2. ACT: open the link from the email
    const { link } = await readConfirmationLink(email);
    await verifyEmailPage.open(link);

    // 3. CHECK the screen, and that opening the link confirmed nothing
    await expect(verifyEmailPage.confirmButton).toBeVisible();
    expect((await findUserByEmail(email))!.status).toBe("Pending");

    // 2. ACT: confirm
    await verifyEmailPage.confirmButton.click();

    // 3. CHECK the screen
    await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
    await expect(page.getByText("Email verified.")).toBeVisible();

    // 4. CHECK the database
    expect((await findUserByEmail(email))!.status).toBe("Active");
  });

  test("F1001-TC-3102 (F1001-AC-13): Sign up form: live ticks, an error per field, name and email kept", async ({
    page,
  }) => {
    // 1. CREATE the data
    const signUpPage = new SignUpPage(page);
    await signUpPage.open();
    await expect(signUpPage.metRules).toHaveCount(0);

    // 2. ACT: type a password that meets one rule, then one that meets all four
    await signUpPage.password.fill("sunny");
    await expect(signUpPage.metRules).toHaveCount(1);
    await signUpPage.password.fill(PASSWORD);
    await expect(signUpPage.metRules).toHaveCount(4);

    // 2. ACT: send the form with mistakes
    await signUpPage.name.fill("Rahim Uddin");
    await signUpPage.email.fill("not-an-email");
    await signUpPage.password.fill("sunny");
    await signUpPage.confirmPassword.fill("other");
    await signUpPage.submitButton.click();

    // 3. CHECK the screen
    await expect(signUpPage.email).toHaveAccessibleDescription("Invalid email address.");
    await expect(signUpPage.password).toHaveAccessibleDescription(
      "Password doesn't meet requirements.",
    );
    await expect(signUpPage.confirmPassword).toHaveAccessibleDescription("Passwords don't match.");
    await expect(signUpPage.name).toHaveValue("Rahim Uddin");
    await expect(signUpPage.email).toHaveValue("not-an-email");

    // 2. ACT: empty the name
    await signUpPage.name.fill("");

    // 3. CHECK the screen
    await expect(signUpPage.name).toHaveAccessibleDescription("Please enter your name.");
  });

  test("F1001-TC-3103 (F1001-AC-13): Sign up form: existing account gets a message and a Sign in link", async ({
    page,
    newEmail,
  }) => {
    // 1. CREATE the data
    const email = newEmail();
    await createUser(email, "Active");
    const before = await readAccount(email);
    const signUpPage = new SignUpPage(page);

    // 2. ACT in the browser
    await signUpPage.open();
    await signUpPage.signUp("Rahim Uddin", email, PASSWORD);

    // 3. CHECK the screen
    await expect(signUpPage.accountExists).toBeVisible();
    await expect(signUpPage.name).toHaveValue("Rahim Uddin");
    await expect(signUpPage.email).toHaveValue(email);
    await signUpPage.accountExists.getByRole("link", { name: "Sign in" }).click();
    await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();

    // 4. CHECK the database
    expect(await readAccount(email)).toEqual(before);
  });

  test("F1001-TC-3104 (F1001-AC-14): Open link: bad link shows a message and no button", async ({
    page,
  }) => {
    // 1. CREATE the data
    const verifyEmailPage = new VerifyEmailPage(page);

    // 2. ACT in the browser
    await verifyEmailPage.open("/verify-email?token=wrong");

    // 3. CHECK the screen
    await expect(verifyEmailPage.badLink).toBeVisible();
    await expect(verifyEmailPage.confirmButton).toHaveCount(0);
  });
});
