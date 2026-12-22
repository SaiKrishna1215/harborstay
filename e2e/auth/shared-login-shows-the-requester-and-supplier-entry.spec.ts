// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { expect, test } from "../fixtures";

test.describe("Signed-out access", () => {
  test("shared-login-shows-the-requester-and-supplier-entry", async ({ app }) => {
    const { page, login } = app;
    await login.openFromHome();

    // 1. Read the page the seed opened.
    await expect(page).toHaveURL((url) => url.pathname === "/login");
    await expect(login.heading).toBeVisible();
    await expect(login.requesterSupplierCopy).toBeVisible();
    await expect(login.email).toHaveAttribute("required", "");
    await expect(login.password).toHaveAttribute("required", "");
    await expect(login.signInButton).toBeVisible();
    await expect(login.resetPasswordLink).toHaveAttribute("href", "/reset-password");
    await expect(login.adminLoginLink).toHaveAttribute("href", "/admin/login");
    await expect(page).toHaveTitle("HarborStay — Corporate Housing");
  });
});
