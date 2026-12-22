import { expect, type Page } from "@playwright/test";

export class ChangePasswordPage {
  constructor(private readonly page: Page) {}

  get heading() {
    return this.page.getByRole("heading", { name: "Reset password" });
  }

  get currentPassword() {
    return this.page.getByRole("textbox", { name: "Current password" });
  }

  get newPassword() {
    return this.page.getByRole("textbox", { name: "New password At least 8" });
  }

  get confirmPassword() {
    return this.page.getByRole("textbox", { name: "Confirm new password" });
  }

  get updateButton() {
    return this.page.getByRole("button", { name: "Update password" });
  }

  message(text: string, exact = false) {
    return this.page.getByText(text, { exact });
  }

  async openFromNav() {
    await this.page
      .getByRole("link", { name: "Reset password" })
      .and(this.page.locator('a[href="/account/password"]'))
      .click();
    await expect(this.page).toHaveURL((url) => url.pathname === "/account/password");
    await expect(this.heading).toBeVisible();
  }

  async submit(currentPassword: string, newPassword: string, confirm = newPassword) {
    await this.currentPassword.fill(currentPassword);
    await this.newPassword.fill(newPassword);
    await this.confirmPassword.fill(confirm);
    await this.updateButton.click();
  }
}
