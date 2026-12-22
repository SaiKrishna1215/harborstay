// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { requesterEmail, supplierEmail } from "../data";
import { expect, test } from "../fixtures";
import { CREATED_PASSWORD } from "../pages/credentials";

test.describe("Role-specific sign-in and guards", () => {
  test("signed-in-user-is-sent-home-from-the-wrong-area", async ({ app }) => {
    const { page, adminLogin, adminUsers, shell, login, requests, opportunities } = app;
    const requesterAddress = requesterEmail();
    const supplierAddress = supplierEmail();

    // Assumptions: requester and supplier accounts exist, then the browser is signed out.
    await adminLogin.signInToAccounts();
    await adminUsers.createRoleAccount(requesterAddress, "Requester");
    await expect(page.getByRole("cell", { name: requesterAddress, exact: true })).toBeVisible();
    await adminUsers.createRoleAccount(supplierAddress, "Supplier");
    await expect(page.getByRole("cell", { name: supplierAddress, exact: true })).toBeVisible();

    await shell.logout();
    await expect(adminLogin.heading).toBeVisible();
    await adminLogin.sharedLoginLink.click();

    // 1. Sign in as the requester on /login. Open /admin/users.
    await login.signIn(requesterAddress, CREATED_PASSWORD);
    await expect(page).toHaveURL((url) => url.pathname === "/requests");

    await page.goto("/admin/users");
    await expect(page).toHaveURL((url) => url.pathname === "/requests");
    await expect(requests.heading).toBeVisible();

    // 2. Still as the requester, open /opportunities, /login, and /admin/login.
    await page.goto("/opportunities");
    await expect(page).toHaveURL((url) => url.pathname === "/requests");
    await expect(requests.heading).toBeVisible();
    await page.goto("/login");
    await expect(page).toHaveURL((url) => url.pathname === "/requests");
    await expect(requests.heading).toBeVisible();
    await page.goto("/admin/login");
    await expect(page).toHaveURL((url) => url.pathname === "/requests");
    await expect(requests.heading).toBeVisible();

    // 3. Log out. Sign in as the supplier. Open /requests and /admin/users.
    await shell.signOutToSignIn();
    await login.signIn(supplierAddress, CREATED_PASSWORD);
    await expect(page).toHaveURL((url) => url.pathname === "/opportunities");

    await page.goto("/requests");
    await expect(page).toHaveURL((url) => url.pathname === "/opportunities");
    await expect(opportunities.heading).toBeVisible();
    await page.goto("/admin/users");
    await expect(page).toHaveURL((url) => url.pathname === "/opportunities");
    await expect(opportunities.heading).toBeVisible();

    // 4. Still as the supplier, open /login and /admin/login.
    await page.goto("/login");
    await expect(page).toHaveURL((url) => url.pathname === "/opportunities");
    await expect(opportunities.heading).toBeVisible();
    await page.goto("/admin/login");
    await expect(page).toHaveURL((url) => url.pathname === "/opportunities");
    await expect(opportunities.heading).toBeVisible();

    // 5. Log out. Sign in as admin. Open /requests and /opportunities.
    await shell.signOutToSignIn();
    await login.adminLoginLink.click();
    await adminLogin.signIn();
    await expect(adminUsers.heading).toBeVisible();

    await page.goto("/requests");
    await expect(page).toHaveURL((url) => url.pathname === "/admin/users");
    await expect(adminUsers.heading).toBeVisible();
    await page.goto("/opportunities");
    await expect(page).toHaveURL((url) => url.pathname === "/admin/users");
    await expect(adminUsers.heading).toBeVisible();

    // 6. Still as admin, open /admin/login and /login.
    await page.goto("/admin/login");
    await expect(page).toHaveURL((url) => url.pathname === "/admin/users");
    await expect(adminUsers.heading).toBeVisible();
    await page.goto("/login");
    await expect(page).toHaveURL((url) => url.pathname === "/admin/users");
    await expect(adminUsers.heading).toBeVisible();
  });
});
