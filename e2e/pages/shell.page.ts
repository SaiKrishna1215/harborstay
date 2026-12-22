import { expect, type Page } from "@playwright/test";

const LOGOUT_TIMEOUT = 15_000;

export class ShellPage {
  constructor(private readonly page: Page) {}

  get navigation() {
    return this.page.getByRole("navigation");
  }

  get logoutButton() {
    return this.page.getByRole("button", { name: "Log out" });
  }

  get brand() {
    return this.page.getByRole("banner").getByRole("link", { name: "HarborStay" });
  }

  get userChip() {
    return this.page.locator(".userchip");
  }

  navLink(name: string, exact = false) {
    return this.navigation.getByRole("link", { name, exact });
  }

  row(name: string) {
    return this.page.getByRole("row", { name });
  }

  private async isAdminSession() {
    const path = new URL(this.page.url()).pathname;
    if (path.startsWith("/admin")) return true;
    return (await this.navLink("Users", true).count()) > 0;
  }

  async logout() {
    const admin = await this.isAdminSession();
    const loggedOut = this.page.waitForResponse(
      (response) =>
        response.request().method() === "POST" &&
        new URL(response.url()).pathname === "/api/auth/logout",
    );
    await this.logoutButton.click();
    await loggedOut;
    if (admin) {
      await expect(this.page).toHaveURL((url) => url.pathname === "/admin/login", {
        timeout: LOGOUT_TIMEOUT,
      });
      await expect(this.page.getByRole("heading", { name: "Admin sign in" })).toBeVisible({
        timeout: LOGOUT_TIMEOUT,
      });
      return;
    }
    await expect(this.page).toHaveURL((url) => url.pathname === "/login", {
      timeout: LOGOUT_TIMEOUT,
    });
    await expect(this.page.getByRole("heading", { name: "Sign in" })).toBeVisible({
      timeout: LOGOUT_TIMEOUT,
    });
  }

  async logoutTo(path: RegExp) {
    await this.logout();
    await expect(this.page).toHaveURL(path);
  }

  async signOutToSignIn() {
    await this.logout();
    await expect(this.page).toHaveURL((url) => url.pathname === "/login", {
      timeout: LOGOUT_TIMEOUT,
    });
    await expect(this.page.getByRole("heading", { name: "Sign in" })).toBeVisible({
      timeout: LOGOUT_TIMEOUT,
    });
  }

  async logOutToLogin() {
    await this.logout();
    await expect(this.page).toHaveURL(
      (url) => url.pathname === "/admin/login" || url.pathname === "/login",
    );
  }
}
