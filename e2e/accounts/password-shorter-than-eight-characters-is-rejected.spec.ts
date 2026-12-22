// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { emailFor, users } from "../data";
import { expect, test } from "../fixtures";

test.describe("Admin account provisioning", () => {
  test("password-shorter-than-eight-characters-is-rejected", async ({ app }) => {
    const { page, adminLogin, adminUsers } = app;
    const email = emailFor("short");
    const apiEmail = emailFor("short-api");

    // 1. Sign in as admin.
    await adminLogin.signInToAccounts();

    // 2. Type a short email and a 7-character password. Leave Role on Requester. Activate Create user.
    await adminUsers.email.fill(email);
    await adminUsers.password.fill(users.shortPassword);
    await adminUsers.role.selectOption({ label: "Requester" });
    await adminUsers.createButton.click();

    await expect(adminUsers.password).toHaveJSProperty("validity.tooShort", true);
    await expect(adminUsers.createdNotice).toHaveCount(0);
    await expect(adminUsers.accountRow(email)).toHaveCount(0);

    // 3. From the signed-in admin session, POST /api/admin/users with a short password.
    const response = await page.request.post("/api/admin/users", {
      data: { email: apiEmail, password: users.shortPassword, role: "requester" },
    });
    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ error: "Password must be at least 8 characters" });
    await page.reload();
    await expect(adminUsers.heading).toBeVisible();
    await expect(adminUsers.accountRow(apiEmail)).toHaveCount(0);
  });
});
