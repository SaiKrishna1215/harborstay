// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { expect, test } from "../fixtures";

test.describe("Signed-out access", () => {
  test("admin-login-shows-the-administrator-entry", async ({ app }) => {
    const { page, login, adminLogin } = app;
    await login.openFromHome();

    // 1. Activate Use the admin login.
    await login.adminLoginLink.click();
    await expect(page).toHaveURL((url) => url.pathname === "/admin/login");
    await expect(adminLogin.heading).toBeVisible();
    await expect(adminLogin.purposeCopy).toBeVisible();
    await expect(adminLogin.email).toHaveAttribute("required", "");
    await expect(adminLogin.password).toHaveAttribute("required", "");
    await expect(adminLogin.signInButton).toBeVisible();
    await expect(adminLogin.resetPasswordLink).toBeVisible();
    await expect(adminLogin.sharedLoginLink).toHaveAttribute("href", "/login");
  });
});
