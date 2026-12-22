// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { supplierEmail } from "../data";
import { expect, test } from "../fixtures";
import { CREATED_PASSWORD } from "../pages/credentials";

test.describe("Role-specific sign-in and guards", () => {
  test("supplier-lands-on-open-opportunities", async ({ app }) => {
    const { page, adminLogin, adminUsers, shell, login, opportunities, myOptions } = app;
    const email = supplierEmail();

    // 1. As admin, create the supplier, then log out.
    await adminLogin.signInToAccounts();
    await adminUsers.createUser({ email, password: CREATED_PASSWORD, role: "Supplier" });
    await shell.logout();
    await expect(adminLogin.heading).toBeVisible();

    // 2. On Sign in, enter the supplier email and HarborStay1. Activate Sign in.
    await adminLogin.sharedLoginLink.click();
    await login.signIn(email, CREATED_PASSWORD);

    await expect(page).toHaveURL((url) => url.pathname === "/opportunities");
    await expect(opportunities.heading).toBeVisible();
    await expect(shell.navLink("Opportunities")).toBeVisible();
    await expect(shell.navLink("My options")).toBeVisible();
    await expect(shell.navLink("Reset password")).toBeVisible();

    // 3. Activate My options.
    await myOptions.open();
    await expect(page).toHaveURL((url) => url.pathname === "/options");
    await expect(myOptions.emptyState).toBeVisible();
  });
});
