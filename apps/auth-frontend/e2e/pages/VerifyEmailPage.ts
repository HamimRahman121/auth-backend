import type { Locator, Page } from "@playwright/test";

export class VerifyEmailPage {
  readonly confirmButton: Locator;
  readonly badLink: Locator;

  constructor(private readonly page: Page) {
    this.confirmButton = page.getByRole("button", { name: "Confirm my email" });
    this.badLink = page.getByText("Invalid or expired link.");
  }

  async open(link: string): Promise<void> {
    await this.page.goto(link);
  }
}
