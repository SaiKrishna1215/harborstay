// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { requesterEmail } from "../data";
import { expect, test } from "../fixtures";
import { CREATED_PASSWORD } from "../pages/credentials";

test.describe("Role-specific sign-in and guards", () => {
  test("requester-lands-on-my-requests", async ({ app }) => {
    const { page, adminLogin, adminUsers, shell, login, requests } = app;
    const email = requesterEmail();

    // 1. As admin, create the requester, then log out.
    await adminLogin.signInToAccounts();
    await adminUsers.createUser({ email, password: CREATED_PASSWORD, role: "Requester" });
    await shell.logout();
    await expect(adminLogin.heading).toBeVisible();

    // 2. On Sign in, enter the requester email and HarborStay1. Activate Sign in.
    // Name was left blank, so the chip shows the email.
    await adminLogin.sharedLoginLink.click();
    await login.signIn(email, CREATED_PASSWORD);

    await expect(page).toHaveURL((url) => url.pathname === "/requests");
    await expect(requests.heading).toBeVisible();
    await expect(page.getByRole("link", { name: "New request" }).first()).toBeVisible();
    await expect(shell.navLink("My requests")).toBeVisible();
    await expect(shell.navLink("New request")).toBeVisible();
    await expect(shell.navLink("Reset password")).toBeVisible();
    await expect(shell.logoutButton).toBeVisible();
    await expect(shell.navigation.getByText(email, { exact: true })).toBeVisible();
    await expect(requests.emptyState).toBeVisible();
  });
});
