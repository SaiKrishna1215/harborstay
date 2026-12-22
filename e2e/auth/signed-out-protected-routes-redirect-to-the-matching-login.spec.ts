// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { expect, test } from "../fixtures";

test.describe("Signed-out access", () => {
  test("signed-out-protected-routes-redirect-to-the-matching-login", async ({ app }) => {
    const { page, login, adminLogin } = app;
    await login.openFromHome();

    // 1. Open /requests.
    await page.goto("/requests");
    await expect(page).toHaveURL((url) => url.pathname === "/login");
    await expect(login.heading).toBeVisible();

    // 2. Open /requests/new.
    await page.goto("/requests/new");
    await expect(page).toHaveURL((url) => url.pathname === "/login");
    await expect(login.heading).toBeVisible();

    // 3. Open /opportunities.
    await page.goto("/opportunities");
    await expect(page).toHaveURL((url) => url.pathname === "/login");
    await expect(login.heading).toBeVisible();

    // 4. Open /options.
    await page.goto("/options");
    await expect(page).toHaveURL((url) => url.pathname === "/login");
    await expect(login.heading).toBeVisible();

    // 5. Open /account/password.
    await page.goto("/account/password");
    await expect(page).toHaveURL((url) => url.pathname === "/login");
    await expect(login.heading).toBeVisible();

    // 6. Open /admin/users.
    await page.goto("/admin/users");
    await expect(page).toHaveURL((url) => url.pathname === "/admin/login");
    await expect(adminLogin.heading).toBeVisible();
  });
});
