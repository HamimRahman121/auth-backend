import type { Locator, Page } from "@playwright/test";

export class SignUpPage {
  readonly name: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly confirmPassword: Locator;
  readonly submitButton: Locator;
  /** The password rules that have a tick. */
  readonly metRules: Locator;
  readonly accountExists: Locator;
  readonly checkYourEmail: Locator;

  constructor(private readonly page: Page) {
    this.name = page.getByLabel("Name");
    this.email = page.getByLabel("Email");
    this.password = page.getByLabel("Password", { exact: true });
    this.confirmPassword = page.getByLabel("Confirm password");
    this.submitButton = page.getByRole("button", { name: "Sign up" });
    this.metRules = page.getByRole("list", { name: "Password rules" }).getByText("(met)");
    this.accountExists = page
      .getByRole("alert")
      .filter({ hasText: "Account already exists. Please sign in." });
    this.checkYourEmail = page.getByRole("heading", { name: "Check your email" });
  }

  async open(): Promise<void> {
    await this.page.goto("/signup");
  }

  async signUp(name: string, email: string, password: string): Promise<void> {
    await this.name.fill(name);
    await this.email.fill(email);
    await this.password.fill(password);
    await this.confirmPassword.fill(password);
    await this.submitButton.click();
  }
}
