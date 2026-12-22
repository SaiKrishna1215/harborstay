// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { requesterEmail, users } from "../data";
import { expect, test } from "../fixtures";
import { CREATED_PASSWORD } from "../pages/credentials";

test.describe("Admin account provisioning", () => {
  test("admin-replaces-a-user-password", async ({ app }) => {
    const { page, adminLogin, adminUsers, shell, login, requests } = app;
    const email = requesterEmail();
    const nextPassword = users.nextPassword;

    // 1. Sign in as admin and create the requester.
    await adminLogin.signInToAccounts();
    await adminUsers.createUser({ email, password: CREATED_PASSWORD });

    const requesterRow = adminUsers.accountRow(email);

    // 2. In that row's Set password field, type HarborStay2. Activate that row's Save.
    await adminUsers.setPassword(email, nextPassword);
    await expect(requesterRow.getByPlaceholder("New password")).toHaveValue("");

    // 3. Activate Log out.
    await shell.logout();
    await expect(page).toHaveURL((url) => url.pathname === "/admin/login");
    await expect(adminLogin.heading).toBeVisible();

    // 4. Open /login. Sign in with the original password.
    await login.open();
    await login.signIn(email, CREATED_PASSWORD);
    await expect(login.message("Invalid email or password")).toBeVisible();
    await expect(page).toHaveURL((url) => url.pathname === "/login");

    // 5. Sign in with the replacement password.
    await login.signIn(email, nextPassword);
    await expect(page).toHaveURL((url) => url.pathname === "/requests");
    await expect(requests.heading).toBeVisible();
  });
});
