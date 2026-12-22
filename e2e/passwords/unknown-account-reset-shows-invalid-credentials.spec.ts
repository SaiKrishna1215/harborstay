// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { nobodyEmail, users } from "../data";
import { expect, test } from "../fixtures";

test.describe("Signed-out password reset", () => {
  test("unknown-account-reset-shows-invalid-credentials", async ({ app }) => {
    const { page, resetPassword } = app;
    const email = nobodyEmail();
    await page.goto("/reset-password");

    // 1. Type nobody-{tag}@example.com into Email, current-pass into Current password, and longenough1 into both New password and Confirm new password. Activate Reset password.
    await resetPassword.submit(email, users.resetCurrent, users.resetNew);

    await expect(page).toHaveURL((url) => url.pathname === "/reset-password");
    await expect(resetPassword.message("Invalid email or password")).toBeVisible();
  });
});
