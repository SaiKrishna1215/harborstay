import { expect, type Page } from "@playwright/test";
import { adminEmail, adminPassword } from "./credentials";

export class AdminLoginPage {
  constructor(private readonly page: Page) {}

  get heading() {
    return this.page.getByRole("heading", { name: "Admin sign in" });
  }

  get email() {
    return this.page.getByRole("textbox", { name: "Email" });
  }

  get password() {
    return this.page.getByRole("textbox", { name: "Password" });
  }

  get signInButton() {
    return this.page.getByRole("button", { name: "Sign in as admin" });
  }

  get resetPasswordLink() {
    return this.page.getByRole("link", { name: "Reset password" });
  }

  get sharedLoginLink() {
    return this.page.getByRole("link", { name: "Use the shared login" });
  }

  get purposeCopy() {
    return this.page.getByText("Create requester and supplier accounts with an email and password.");
  }

  message(text: string) {
    return this.page.getByText(text);
  }

  async open() {
    await this.page.goto("/admin/login");
    await expect(this.heading).toBeVisible();
  }

  async openFromSharedLogin() {
    await this.page.getByRole("link", { name: "Use the admin login" }).click();
    await expect(this.heading).toBeVisible();
  }

  async signIn(email = adminEmail(), password = adminPassword()) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.signInButton.click();
  }

  async signInToAccounts() {
    await this.page.goto("/");
    await this.openFromSharedLogin();
    await this.signIn();
    await expect(this.page.getByRole("heading", { name: "People and accounts" })).toBeVisible();
  }

  async ensureSignedIn() {
    if (this.page.url().includes("/admin/users")) return;
    await this.page.goto("/");
    if (this.page.url().includes("/admin/users")) return;
    await this.page.getByRole("link", { name: "Use the admin login" }).click();
    await this.signIn();
    await expect(this.page.getByRole("heading", { name: "People and accounts" })).toBeVisible();
  }
}
