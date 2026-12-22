// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { expect, test } from "../fixtures";

test.describe("Signed-out access", () => {
  test("login-pages-support-back-forward-and-reload", async ({ app }) => {
    const { page, login, adminLogin } = app;
    await login.openFromHome();

    // 1. Activate Use the admin login.
    await login.adminLoginLink.click();
    await expect(page).toHaveURL((url) => url.pathname === "/admin/login");
    await expect(adminLogin.heading).toBeVisible();

    // 2. Go back.
    await page.goBack();
    await expect(page).toHaveURL((url) => url.pathname === "/login");
    await expect(login.heading).toBeVisible();

    // 3. Go forward.
    await page.goForward();
    await expect(page).toHaveURL((url) => url.pathname === "/admin/login");
    await expect(adminLogin.heading).toBeVisible();

    // 4. Reload.
    await page.reload();
    await expect(page).toHaveURL((url) => url.pathname === "/admin/login");
    await expect(adminLogin.heading).toBeVisible();

    // 5. Activate Use the shared login.
    await adminLogin.sharedLoginLink.click();
    await expect(page).toHaveURL((url) => url.pathname === "/login");
    await expect(login.heading).toBeVisible();
  });
});
