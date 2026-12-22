// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { expect, test } from "../fixtures";

test.describe("Signed-out access", () => {
  test("unknown-url-ends-on-shared-login", async ({ app }) => {
    const { page, login } = app;
    await login.openFromHome();

    // 1. Open /does-not-exist.
    await page.goto("/does-not-exist");
    await expect(page).toHaveURL((url) => url.pathname === "/login");
    await expect(login.heading).toBeVisible();

    // 2. Open /.
    await page.goto("/");
    await expect(page).toHaveURL((url) => url.pathname === "/login");
    await expect(login.heading).toBeVisible();
  });
});
