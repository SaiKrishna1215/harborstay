// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { requesterEmail, users } from "../data";
import { expect, test } from "../fixtures";
import { CREATED_PASSWORD } from "../pages/credentials";

test.describe("Admin account provisioning", () => {
  test("admin-save-rejects-a-short-password", async ({ app }) => {
    const { page, adminLogin, adminUsers, shell, login, requests } = app;
    const email = requesterEmail();

    // 1. Sign in as admin and create requester-{tag}@example.com / HarborStay1 / Requester.
    await adminLogin.signInToAccounts();
    await adminUsers.createUser({ email, password: CREATED_PASSWORD, role: "Requester" });

    const requesterRow = adminUsers.accountRow(email);

    // 2. In that row's New password field, type short12. Activate that row's Save.
    await requesterRow.getByPlaceholder("New password").fill(users.shortPassword);
    await requesterRow.getByRole("button", { name: "Save" }).click();
    await expect(adminUsers.shortPasswordError).toBeVisible();
    await expect(adminUsers.passwordUpdatedNotice).toHaveCount(0);

    // 3. PATCH /api/admin/users/{id}/password for that user with a short password from the admin session.
    const listed = await page.request.get("/api/admin/users");
    expect(listed.ok()).toBeTruthy();
    const payload = await listed.json();
    const user = payload.users.find((entry: { email: string; id: string }) => entry.email === email);
    expect(user).toBeTruthy();
    const response = await page.request.patch(`/api/admin/users/${user.id}/password`, {
      data: { password: users.shortPassword },
    });
    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ error: "Password must be at least 8 characters" });

    // 4. Log out. Open /login and sign in as requester-{tag}@example.com with HarborStay1.
    await shell.logout();
    await expect(page).toHaveURL((url) => url.pathname === "/admin/login");
    await login.open();
    await login.signIn(email, CREATED_PASSWORD);
    await expect(page).toHaveURL((url) => url.pathname === "/requests");
    await expect(requests.heading).toBeVisible();
  });
});
