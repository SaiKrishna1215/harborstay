import { expect, type Page } from "@playwright/test";
import { CREATED_PASSWORD } from "./credentials";

export class LoginPage {
  constructor(private readonly page: Page) {}

  get heading() {
    return this.page.getByRole("heading", { name: "Sign in" });
  }

  get email() {
    return this.page.getByRole("textbox", { name: "Email" });
  }

  get password() {
    return this.page.getByRole("textbox", { name: "Password" });
  }

  get signInButton() {
    return this.page.getByRole("button", { name: "Sign in", exact: true });
  }

  get resetPasswordLink() {
    return this.page.getByRole("link", { name: "Reset password" });
  }

  get adminLoginLink() {
    return this.page.getByRole("link", { name: "Use the admin login" });
  }

  get requesterSupplierCopy() {
    return this.page.getByText("Requesters and suppliers use this page.");
  }

  message(text: string) {
    return this.page.getByText(text);
  }

  async open() {
    await this.page.goto("/login");
    await expect(this.heading).toBeVisible();
  }

  async openFromHome() {
    await this.page.goto("/");
  }

  async signIn(email: string, password: string) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.signInButton.click();
  }

  async signInRequester(email: string) {
    const logout = this.page.getByRole("button", { name: "Log out" });
    if (await logout.isVisible()) {
      const loggedOut = this.page.waitForResponse(
        (response) =>
          response.request().method() === "POST" &&
          new URL(response.url()).pathname === "/api/auth/logout",
      );
      await logout.click();
      await loggedOut;
      await expect(
        this.page.getByRole("heading", { name: "Admin sign in" }).or(this.heading),
      ).toBeVisible({ timeout: 15_000 });
    }
    if (new URL(this.page.url()).pathname !== "/login") {
      const sharedLogin = this.page.getByRole("link", { name: "Use the shared login" });
      if (await sharedLogin.isVisible()) {
        await sharedLogin.click();
      } else {
        await this.page.goto("/login");
      }
    }
    await expect(this.page).toHaveURL((url) => url.pathname === "/login");
    await expect(this.heading).toBeVisible({ timeout: 15_000 });
    await this.email.fill(email);
    await this.password.fill(CREATED_PASSWORD);
    await this.page.getByRole("button", { name: "Sign in" }).click();
    await expect(this.page.getByRole("heading", { name: "Your housing requests" })).toBeVisible({
      timeout: 15_000,
    });
  }

  async signInExpecting(email: string, heading: string, password = CREATED_PASSWORD) {
    await this.page.goto("/login");
    await this.email.fill(email);
    await this.password.fill(password);
    await this.page.getByRole("button", { name: "Sign in" }).click();
    await expect(this.page.getByRole("heading", { name: heading })).toBeVisible();
  }

  async signInFromCurrent(email: string, home: string, password = CREATED_PASSWORD) {
    if (this.page.url().includes("/admin/login")) {
      await this.page.getByRole("link", { name: "Use the shared login" }).click();
    }
    await expect(this.heading).toBeVisible();
    await this.email.fill(email);
    await this.password.fill(password);
    await this.page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(this.page.getByRole("heading", { name: home })).toBeVisible();
  }
}
