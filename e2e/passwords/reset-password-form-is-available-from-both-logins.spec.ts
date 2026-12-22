// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { expect, test } from "../fixtures";

test.describe("Signed-out password reset", () => {
  test("reset-password-form-is-available-from-both-logins", async ({ app }) => {
    const { page, login, resetPassword } = app;
    await login.openFromHome();

    // 1. Activate Reset password.
    await login.resetPasswordLink.click();

    await expect(page).toHaveURL((url) => url.pathname === "/reset-password");
    await expect(resetPassword.heading).toBeVisible();
    await expect(resetPassword.instructions).toBeVisible();
    await expect(resetPassword.email).toBeVisible();
    await expect(resetPassword.currentPassword).toBeVisible();
    await expect(resetPassword.newPassword).toBeVisible();
    await expect(resetPassword.newPassword).toHaveAccessibleName(/At least 8 characters\./);
    await expect(resetPassword.confirmPassword).toBeVisible();
    await expect(resetPassword.submitButton).toBeVisible();
    await expect(resetPassword.signInLink).toHaveAttribute("href", "/login");

    // 2. Activate sign in, then Use the admin login, then Reset password.
    await resetPassword.signInLink.click();
    await login.adminLoginLink.click();
    await app.adminLogin.resetPasswordLink.click();

    await expect(page).toHaveURL((url) => url.pathname === "/reset-password");
    await expect(resetPassword.heading).toBeVisible();
  });
});
