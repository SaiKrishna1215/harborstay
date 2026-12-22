// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { guestName, requesterEmail, supplierEmail, supplierName } from "../data";
import { expect, test } from "../fixtures";
import { CREATED_PASSWORD } from "../pages/credentials";

test.describe("Passwords and session", () => {
  test("reload-keeps-the-session-until-logout", async ({ app }) => {
    test.setTimeout(60_000);
    const { page, login, adminLogin, adminUsers, shell, requests, opportunities } = app;
    const requesterAddress = requesterEmail();
    const supplierAddress = supplierEmail();
    const requesterDisplayName = guestName();
    const supplierDisplayName = supplierName();

    // Create a requester and a supplier, then sign the admin out.
    await adminLogin.signInToAccounts();
    await adminUsers.createNamedActive(requesterAddress, requesterDisplayName, "Requester");
    await adminUsers.createNamedActive(supplierAddress, supplierDisplayName, "Supplier");
    await shell.logout();
    await expect(page).toHaveURL((url) => url.pathname === "/admin/login");
    await adminLogin.sharedLoginLink.click();

    // 1. Sign in as the requester. Reload on /requests.
    await login.signIn(requesterAddress, CREATED_PASSWORD);
    await expect(page).toHaveURL((url) => url.pathname === "/requests");
    await page.reload();
    await expect(requests.heading).toBeVisible();

    // 2. Activate the HarborStay brand.
    await shell.brand.click();
    await expect(requests.heading).toBeVisible();
    await expect(page).toHaveURL((url) => url.pathname === "/requests");

    // 3. Activate Log out, then open /requests.
    await shell.logout();
    await expect(page).toHaveURL((url) => url.pathname === "/login");
    await page.goto("/requests");
    await expect(page).toHaveURL((url) => url.pathname === "/login");

    // 4. Sign in as the supplier. Reload on /opportunities, then activate HarborStay.
    await login.signIn(supplierAddress, CREATED_PASSWORD);
    await expect(page).toHaveURL((url) => url.pathname === "/opportunities");
    await page.reload();
    await expect(opportunities.heading).toBeVisible();
    await shell.brand.click();
    await expect(opportunities.heading).toBeVisible();

    // 5. Log out.
    await shell.logout();
    await expect(page).toHaveURL((url) => url.pathname === "/login");

    // 6. Sign in as admin. Reload on /admin/users, then activate HarborStay.
    await login.adminLoginLink.click();
    await adminLogin.signIn();
    await expect(page).toHaveURL((url) => url.pathname === "/admin/users");
    await page.reload();
    await expect(adminUsers.heading).toBeVisible();
    await shell.brand.click();
    await expect(adminUsers.heading).toBeVisible();

    // 7. Log out and open /admin/users.
    await shell.logout();
    await expect(page).toHaveURL((url) => url.pathname === "/admin/login");
    await page.goto("/admin/users");
    await expect(page).toHaveURL((url) => url.pathname === "/admin/login");
  });
});
