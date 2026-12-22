// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { expect, test } from "../fixtures";

test.describe("Admin account provisioning", () => {
  test("admin-signs-in-to-people-and-accounts", async ({ app }) => {
    const { page, login, adminLogin, adminUsers, shell } = app;
    const email = process.env.ADMIN_EMAIL || "admin@harborstay.local";
    await login.openFromHome();

    // 1. Activate Use the admin login.
    await login.adminLoginLink.click();

    // 2. Type ADMIN_EMAIL into Email and ADMIN_PASSWORD into Password. Activate Sign in as admin.
    await adminLogin.signIn();

    await expect(page).toHaveURL(/\/admin\/users$/);
    await expect(adminUsers.heading).toBeVisible();
    await expect(adminUsers.createHeading).toBeVisible();
    await expect(adminUsers.email).toBeVisible();
    await expect(adminUsers.name).toBeVisible();
    await expect(adminUsers.password).toBeVisible();
    await expect(adminUsers.role).toBeVisible();
    await expect(adminUsers.createForm.getByText("At least 8 characters.")).toBeVisible();
    await expect(adminUsers.role).toHaveValue("requester");
    await expect(adminUsers.role.locator("option")).toHaveText(["Requester", "Supplier"]);
    await expect(adminUsers.createButton).toBeVisible();
    await expect(adminUsers.accountsHeading).toBeVisible();
    await expect(shell.navLink("Users")).toBeVisible();
    await expect(shell.navLink("Reset password")).toBeVisible();
    await expect(shell.logoutButton).toBeVisible();
    await expect(shell.brand).toContainText("HarborStay");
    await expect(shell.brand).toContainText("Corporate housing desk");
    await expect(shell.userChip).toHaveText(
      new RegExp(`^(?:${email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}|HarborStay Admin)$`),
    );
    await expect(adminUsers.accountRow(email)).toHaveCount(0);
  });
});
