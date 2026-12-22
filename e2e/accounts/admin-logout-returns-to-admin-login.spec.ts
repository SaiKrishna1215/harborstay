// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { expect, test } from "../fixtures";

test.describe("Admin account provisioning", () => {
  test("admin-logout-returns-to-admin-login", async ({ app }) => {
    const { page, adminLogin, adminUsers, shell } = app;

    // 1. Sign in as admin from Use the admin login.
    await adminLogin.signInToAccounts();
    await expect(adminUsers.heading).toBeVisible();

    // 2. Activate Log out.
    await shell.logout();
    await expect(page).toHaveURL((url) => url.pathname === "/admin/login");
    await expect(adminLogin.heading).toBeVisible();

    // 3. Open /admin/users.
    await page.goto("/admin/users");
    await expect(page).toHaveURL((url) => url.pathname === "/admin/login");
    await expect(adminLogin.heading).toBeVisible();

    // 4. Reload.
    await page.reload();
    await expect(adminLogin.heading).toBeVisible();
  });
});
