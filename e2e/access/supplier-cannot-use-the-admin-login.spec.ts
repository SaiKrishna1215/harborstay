// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { supplierEmail } from "../data";
import { expect, test } from "../fixtures";
import { CREATED_PASSWORD } from "../pages/credentials";

test.describe("Role-specific sign-in and guards", () => {
  test("supplier-cannot-use-the-admin-login", async ({ app }) => {
    const { page, adminLogin, adminUsers, shell, login } = app;
    const email = supplierEmail();

    // 1. As admin, create the supplier, then log out.
    await adminLogin.signInToAccounts();
    await adminUsers.createUser({ email, password: CREATED_PASSWORD, role: "Supplier" });
    await shell.logout();
    await expect(adminLogin.heading).toBeVisible();

    // 2. On Admin sign in, enter the supplier email and HarborStay1. Activate Sign in as admin.
    await adminLogin.signIn(email, CREATED_PASSWORD);
    await expect(page).toHaveURL((url) => url.pathname === "/admin/login");
    await expect(adminLogin.message("Admin login is required for this account type")).toBeVisible();
    await expect(adminLogin.heading).toBeVisible();

    // 3. Open /opportunities.
    await page.goto("/opportunities");
    await expect(page).toHaveURL((url) => url.pathname === "/login");
    await expect(login.heading).toBeVisible();
  });
});
