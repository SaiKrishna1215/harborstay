// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { requesterEmail, users } from "../data";
import { expect, test } from "../fixtures";
import { CREATED_PASSWORD } from "../pages/credentials";

test.describe("Passwords and session", () => {
  test("password-shorter-than-eight-is-rejected-on-reset-and-change", async ({ app }) => {
    const { page, adminLogin, adminUsers, shell, login, resetPassword, changePassword, requests } = app;
    const email = requesterEmail();

    await adminLogin.signInToAccounts();
    await adminUsers.createUser({ email, password: CREATED_PASSWORD, role: "Requester" });
    await shell.logout();
    await expect(adminLogin.heading).toBeVisible();

    // 1. Open /reset-password. Enter the requester email, current password HarborStay1, and short12 in both new-password fields. Activate Reset password.
    await page.goto("/reset-password");
    await expect(resetPassword.heading).toBeVisible();
    await resetPassword.submit(email, CREATED_PASSWORD, users.shortPassword);
    await expect(resetPassword.newPassword).toHaveJSProperty("validity.tooShort", true);
    await expect(page).toHaveURL((url) => url.pathname === "/reset-password");
    await expect(page.getByText("Password updated. Sign in with your new password.")).toHaveCount(0);

    // 2. POST /api/auth/reset-password with the same email, current password HarborStay1, and new password short12.
    const resetResponse = await page.request.post("/api/auth/reset-password", {
      data: { email, currentPassword: CREATED_PASSWORD, newPassword: users.shortPassword },
    });
    expect(resetResponse.status()).toBe(400);
    expect(await resetResponse.json()).toEqual({ error: "New password must be at least 8 characters" });

    // 3. Sign in as the requester and open /account/password. Enter current password HarborStay1 and short12 in both new-password fields. Activate Update password.
    await login.open();
    await login.signIn(email, CREATED_PASSWORD);
    await expect(requests.heading).toBeVisible();
    await changePassword.openFromNav();
    await changePassword.submit(CREATED_PASSWORD, users.shortPassword);
    await expect(changePassword.newPassword).toHaveJSProperty("validity.tooShort", true);
    await expect(changePassword.message("Password updated.", true)).toHaveCount(0);

    // 4. POST /api/auth/change-password with current password HarborStay1 and new password short12.
    const changeResponse = await page.request.post("/api/auth/change-password", {
      data: { currentPassword: CREATED_PASSWORD, newPassword: users.shortPassword },
    });
    expect(changeResponse.status()).toBe(400);
    expect(await changeResponse.json()).toEqual({ error: "New password must be at least 8 characters" });

    // 5. Log out and sign in with HarborStay1.
    await shell.logout();
    await expect(page).toHaveURL((url) => url.pathname === "/login");
    await login.signIn(email, CREATED_PASSWORD);
    await expect(page).toHaveURL((url) => url.pathname === "/requests");
    await expect(requests.heading).toBeVisible();
  });
});
