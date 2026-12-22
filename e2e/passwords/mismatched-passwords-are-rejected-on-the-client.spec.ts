// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { nobodyEmail, users } from "../data";
import { expect, test } from "../fixtures";

test.describe("Signed-out password reset", () => {
  test("mismatched-passwords-are-rejected-on-the-client", async ({ app }) => {
    const { page, resetPassword } = app;
    const email = nobodyEmail();
    await page.goto("/reset-password");

    // 1. Type nobody-{tag}@example.com into Email, current-pass into Current password, longenough1 into New password, and longenough2 into Confirm new password. Activate Reset password.
    await resetPassword.submit(email, users.resetCurrent, users.resetNew, users.resetMismatch);

    await expect(page).toHaveURL((url) => url.pathname === "/reset-password");
    await expect(resetPassword.message("Passwords do not match")).toBeVisible();
    await expect(resetPassword.heading).toBeVisible();
  });
});
