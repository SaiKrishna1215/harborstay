// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { users } from "../data";
import { expect, test } from "../fixtures";
import { adminEmail } from "../pages/credentials";

test.describe("Signed-out access", () => {
  test("unknown-admin-login-shows-invalid-credentials", async ({ app }) => {
    const { page, login, adminLogin } = app;
    await login.openFromHome();

    // 1. Activate Use the admin login.
    await login.adminLoginLink.click();

    // 2. Type the ADMIN_EMAIL value into Email and not-the-password into Password. Activate Sign in as admin.
    await adminLogin.signIn(adminEmail(), users.unknownPassword);
    await expect(page).toHaveURL((url) => url.pathname === "/admin/login");
    await expect(adminLogin.message("Invalid email or password")).toBeVisible();
    await expect(adminLogin.heading).toBeVisible();
  });
});
