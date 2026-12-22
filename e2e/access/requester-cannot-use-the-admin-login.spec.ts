// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { requesterEmail } from "../data";
import { expect, test } from "../fixtures";
import { CREATED_PASSWORD } from "../pages/credentials";

test.describe("Role-specific sign-in and guards", () => {
  test("requester-cannot-use-the-admin-login", async ({ app }) => {
    const { page, adminLogin, adminUsers, shell } = app;
    const email = requesterEmail();

    // 1. As admin, create the requester, then log out.
    await adminLogin.signInToAccounts();
    await adminUsers.createUser({ email, password: CREATED_PASSWORD, role: "Requester" });
    await shell.logout();
    await expect(adminLogin.heading).toBeVisible();

    // 2. On Admin sign in, enter the requester email and HarborStay1. Activate Sign in as admin.
    await adminLogin.signIn(email, CREATED_PASSWORD);

    await expect(page).toHaveURL((url) => url.pathname === "/admin/login");
    await expect(adminLogin.message("Admin login is required for this account type")).toBeVisible();

    // 3. Open /requests.
    await page.goto("/requests");
    await expect(page).toHaveURL((url) => url.pathname === "/login");
  });
});
