// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { requesterEmail } from "../data";
import { expect, test } from "../fixtures";
import { CREATED_PASSWORD } from "../pages/credentials";

test.describe("Admin account provisioning", () => {
  test("duplicate-email-is-rejected", async ({ app }) => {
    const { page, adminLogin, adminUsers } = app;
    const email = requesterEmail();

    // 1. Sign in as admin and create the requester once.
    await adminLogin.signInToAccounts();
    await adminUsers.createUser({ email, password: CREATED_PASSWORD });

    // 2. Submit the same email again with password HarborStay1 and Role Requester.
    await adminUsers.email.fill(email);
    await adminUsers.password.fill(CREATED_PASSWORD);
    await adminUsers.role.selectOption({ label: "Requester" });
    await adminUsers.createButton.click();

    await expect(page.getByText("An account with this email already exists")).toBeVisible({
      timeout: 15_000,
    });
    await expect(adminUsers.accountRow(email)).toHaveCount(1);
  });
});
