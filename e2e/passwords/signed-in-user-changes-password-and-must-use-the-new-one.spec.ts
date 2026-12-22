// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { guestName, requesterEmail, users } from "../data";
import { expect, test } from "../fixtures";
import { CREATED_PASSWORD } from "../pages/credentials";

test.describe("Passwords and session", () => {
  test("signed-in-user-changes-password-and-must-use-the-new-one", async ({ app }) => {
    const { page, login, adminLogin, adminUsers, shell, changePassword, requests } = app;
    const email = requesterEmail();
    const name = guestName();
    const nextPassword = users.nextPassword;

    // Disposable requester created through People and accounts, then back to shared Sign in.
    await adminLogin.signInToAccounts();
    await adminUsers.createUser({ email, name, password: CREATED_PASSWORD, role: "Requester" });
    await shell.logout();
    await expect(page).toHaveURL((url) => url.pathname === "/admin/login");
    await adminLogin.sharedLoginLink.click();

    // 1. Sign in as the requester. Activate Reset password in the nav.
    await login.signIn(email, CREATED_PASSWORD);
    await changePassword.openFromNav();
    await expect(changePassword.currentPassword).toBeVisible();
    await expect(changePassword.newPassword).toBeVisible();
    await expect(changePassword.confirmPassword).toBeVisible();
    await expect(changePassword.updateButton).toBeVisible();

    // 2. Type HarborStay1 into Current password and HarborStay2 into both new-password fields. Activate Update password.
    await changePassword.submit(CREATED_PASSWORD, nextPassword);
    await expect(changePassword.message("Password updated.", true)).toBeVisible();
    await expect(changePassword.currentPassword).toHaveValue("");
    await expect(changePassword.newPassword).toHaveValue("");
    await expect(changePassword.confirmPassword).toHaveValue("");
    await expect(shell.navLink("My requests")).toBeVisible();
    await expect(shell.navigation.getByText(name, { exact: true })).toBeVisible();
    await expect(shell.logoutButton).toBeVisible();
    await expect(page).toHaveURL((url) => url.pathname === "/account/password");

    // 3. Activate Log out.
    await shell.logout();
    await expect(page).toHaveURL((url) => url.pathname === "/login");
    await expect(login.heading).toBeVisible();

    // 4. Sign in with HarborStay1.
    await login.signIn(email, CREATED_PASSWORD);
    await expect(login.message("Invalid email or password")).toBeVisible();

    // 5. Sign in with HarborStay2.
    await login.signIn(email, nextPassword);
    await expect(page).toHaveURL((url) => url.pathname === "/requests");
    await expect(requests.heading).toBeVisible();
  });
});
