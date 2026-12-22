// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { guestName, requesterEmail, users } from "../data";
import { expect, test } from "../fixtures";
import { CREATED_PASSWORD } from "../pages/credentials";

test.describe("Passwords and session", () => {
  test("password-change-rejects-a-mismatch-and-a-reused-password", async ({ app }) => {
    const { page, login, adminLogin, adminUsers, shell, changePassword } = app;
    const email = requesterEmail();
    const name = guestName();

    // Requester is signed in on /account/password with current password HarborStay1.
    await adminLogin.signInToAccounts();
    await adminUsers.createUser({ email, name, password: CREATED_PASSWORD, role: "Requester" });
    await shell.logout();
    await adminLogin.sharedLoginLink.click();
    await login.signIn(email, CREATED_PASSWORD);
    await changePassword.openFromNav();

    // 1. Type HarborStay1 as the current password, HarborStay2 as the new password, and HarborStay3 as the confirmation. Activate Update password.
    await changePassword.submit(CREATED_PASSWORD, users.nextPassword, users.thirdPassword);
    await expect(changePassword.message("Passwords do not match")).toBeVisible();
    await expect(changePassword.message("Password updated.", true)).toHaveCount(0);
    await expect(page).toHaveURL((url) => url.pathname === "/account/password");

    // 2. Type HarborStay1 into Current password and into both new-password fields. Activate Update password.
    await changePassword.submit(CREATED_PASSWORD, CREATED_PASSWORD);
    await expect(
      changePassword.message("New password must be different from the current password"),
    ).toBeVisible();
    await expect(changePassword.message("Password updated.", true)).toHaveCount(0);

    // 3. Type wrong-current into Current password and HarborStay2 into both new-password fields. Activate Update password.
    await changePassword.submit(users.wrongCurrent, users.nextPassword);
    await expect(changePassword.message("Current password is incorrect")).toBeVisible();
    await expect(changePassword.message("Password updated.", true)).toHaveCount(0);

    // 4. Log out and sign in with HarborStay1.
    await shell.logout();
    await login.signIn(email, CREATED_PASSWORD);
    await expect(page).toHaveURL((url) => url.pathname === "/requests");
  });
});
