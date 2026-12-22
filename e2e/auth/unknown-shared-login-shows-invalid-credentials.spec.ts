// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { nobodyEmail, users } from "../data";
import { expect, test } from "../fixtures";

test.describe("Signed-out access", () => {
  test("unknown-shared-login-shows-invalid-credentials", async ({ app }) => {
    const { page, login } = app;
    const email = nobodyEmail();
    await login.openFromHome();

    // 1. Type nobody-{tag}@example.com into Email and not-the-password into Password. Activate Sign in.
    await login.signIn(email, users.unknownPassword);
    await expect(page).toHaveURL((url) => url.pathname === "/login");
    await expect(login.message("Invalid email or password")).toBeVisible();
    await expect(login.heading).toBeVisible();
    await expect(login.email).toHaveValue(email);
  });
});
