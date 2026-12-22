import { expect, type Page } from "@playwright/test";

export class ResetPasswordPage {
  constructor(private readonly page: Page) {}

  get heading() {
    return this.page.getByRole("heading", { name: "Reset password" });
  }

  get email() {
    return this.page.getByRole("textbox", { name: "Email" });
  }

  get currentPassword() {
    return this.page.getByRole("textbox", { name: "Current password" });
  }

  get newPassword() {
    return this.page.getByRole("textbox", { name: /^New password/ });
  }

  get confirmPassword() {
    return this.page.getByRole("textbox", { name: "Confirm new password" });
  }

  get submitButton() {
    return this.page.getByRole("button", { name: "Reset password" });
  }

  get signInLink() {
    return this.page.getByRole("link", { name: "sign in" });
  }

  get instructions() {
    return this.page.getByText("Enter your email, current password, and a new password.");
  }

  message(text: string) {
    return this.page.getByText(text);
  }

  async openFromCurrentPage() {
    await this.page.getByRole("link", { name: "Reset password" }).click();
    await expect(this.heading).toBeVisible();
  }

  async submit(email: string, currentPassword: string, newPassword: string, confirm = newPassword) {
    await this.email.fill(email);
    await this.currentPassword.fill(currentPassword);
    await this.newPassword.fill(newPassword);
    await this.confirmPassword.fill(confirm);
    await this.submitButton.click();
  }
}
