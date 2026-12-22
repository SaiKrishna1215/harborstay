// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { guestName, requesterEmail, supplierEmail, supplierName } from "../data";
import { expect, test } from "../fixtures";
import { CREATED_PASSWORD } from "../pages/credentials";

test.describe("Admin account provisioning", () => {
  test("admin-creates-an-active-requester-and-supplier", async ({ app }) => {
    const { login, adminLogin, adminUsers } = app;
    const requesterAddress = requesterEmail();
    const supplierAddress = supplierEmail();
    const requesterName = guestName();
    const supplierDisplayName = supplierName();

    await login.openFromHome();

    // 1. Sign in as admin if the seed is still on Sign in.
    await login.adminLoginLink.click();
    await adminLogin.signIn();
    await expect(adminUsers.heading).toBeVisible();

    // 2. Under Create a user, type the requester email, name, and password. Leave Role on Requester. Activate Create user.
    await adminUsers.email.fill(requesterAddress);
    await adminUsers.name.fill(requesterName);
    await adminUsers.password.fill(CREATED_PASSWORD);
    const requesterCreated = adminUsers.waitForCreateResponse(requesterAddress);
    await adminUsers.createButton.click();
    await requesterCreated;

    await expect(adminUsers.createdNotice).toBeVisible({ timeout: 15_000 });
    await expect(adminUsers.createButton).toBeEnabled({ timeout: 15_000 });
    await expect(adminUsers.email).toHaveValue("");
    await expect(adminUsers.name).toHaveValue("");
    await expect(adminUsers.password).toHaveValue("");

    const requesterRow = adminUsers.accountRow(requesterAddress);
    await expect(requesterRow.getByRole("cell", { name: requesterName, exact: true })).toBeVisible({
      timeout: 15_000,
    });
    await expect(requesterRow.getByRole("cell", { name: "requester", exact: true })).toBeVisible();
    await expect(requesterRow.getByRole("cell", { name: "active", exact: true })).toBeVisible();

    // 3. Create the supplier with Role Supplier.
    await adminUsers.email.fill(supplierAddress);
    await adminUsers.name.fill(supplierDisplayName);
    await adminUsers.password.fill(CREATED_PASSWORD);
    await adminUsers.role.selectOption({ label: "Supplier" });
    const supplierCreated = adminUsers.waitForCreateResponse(supplierAddress);
    await adminUsers.createButton.click();
    await supplierCreated;

    const supplierRow = adminUsers.accountRow(supplierAddress);
    await expect(supplierRow.getByRole("cell", { name: "supplier", exact: true })).toBeVisible({
      timeout: 15_000,
    });
    await expect(supplierRow.getByRole("cell", { name: "active", exact: true })).toBeVisible();
    await expect(requesterRow).toBeVisible();
  });
});
