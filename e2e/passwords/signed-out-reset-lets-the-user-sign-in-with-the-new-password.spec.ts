// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { supplierEmail, supplierName, users } from "../data";
import { expect, test } from "../fixtures";
import { CREATED_PASSWORD } from "../pages/credentials";

test.describe("Passwords and session", () => {
  test("signed-out-reset-lets-the-user-sign-in-with-the-new-password", async ({ app }) => {
    const { page, login, adminLogin, adminUsers, shell, resetPassword, opportunities } = app;
    const email = supplierEmail();
    const name = supplierName();
    const nextPassword = users.nextPassword;

    // Supplier exists with HarborStay1. The reset runs against that supplier, never the seeded admin.
    await adminLogin.signInToAccounts();
    await adminUsers.createUser({ email, name, password: CREATED_PASSWORD, role: "Supplier" });
    await shell.logout();
    await expect(page).toHaveURL((url) => url.pathname === "/admin/login");

    // 1. Open /reset-password. Enter the supplier email, current password HarborStay1, and new password HarborStay2 in both new-password fields. Activate Reset password.
    await page.goto("/reset-password");
    await resetPassword.submit(email, CREATED_PASSWORD, nextPassword);
    await expect(page).toHaveURL((url) => url.pathname === "/login");
    await expect(login.message("Password updated. Sign in with your new password.")).toBeVisible();

    // 2. Sign in with HarborStay1.
    await login.signIn(email, CREATED_PASSWORD);
    await expect(login.message("Invalid email or password")).toBeVisible();

    // 3. Sign in with HarborStay2.
    await login.signIn(email, nextPassword);
    await expect(page).toHaveURL((url) => url.pathname === "/opportunities");
    await expect(opportunities.heading).toBeVisible();
  });
});
