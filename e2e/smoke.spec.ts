// spec: specs/regression.plan.md
import { expect, test } from "./fixtures";

test.describe("HarborStay smoke", () => {
  test("shared login page loads", async ({ app }) => {
    await app.login.open();

    await expect(app.login.heading).toBeVisible();
    await expect(app.login.email).toBeVisible();
    await expect(app.login.password).toBeVisible();
    await expect(app.login.signInButton).toBeVisible();
  });

  test("admin login page loads", async ({ app }) => {
    await app.adminLogin.open();

    await expect(app.adminLogin.heading).toBeVisible();
    await expect(app.adminLogin.signInButton).toBeVisible();
  });

  test("signed-out visit to requests redirects to shared login", async ({ app }) => {
    await app.page.goto("/requests");

    await expect(app.page).toHaveURL((url) => url.pathname === "/login");
    await expect(app.login.heading).toBeVisible();
  });
});
