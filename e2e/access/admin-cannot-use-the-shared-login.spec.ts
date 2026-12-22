// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { expect, test } from "../fixtures";
import { adminEmail, adminPassword } from "../pages/credentials";

test.describe("Role-specific sign-in and guards", () => {
  test("admin-cannot-use-the-shared-login", async ({ app }) => {
    const { page, login } = app;

    // 1. On Sign in, enter ADMIN_EMAIL and ADMIN_PASSWORD. Activate Sign in.
    await login.openFromHome();
    await login.signIn(adminEmail(), adminPassword());

    await expect(page).toHaveURL((url) => url.pathname === "/login");
    await expect(login.message("Administrators must sign in at the admin login page")).toBeVisible();
    await expect(login.heading).toBeVisible();

    // 2. Open /admin/users.
    await page.goto("/admin/users");
    await expect(page).toHaveURL((url) => url.pathname === "/admin/login");
  });
});
