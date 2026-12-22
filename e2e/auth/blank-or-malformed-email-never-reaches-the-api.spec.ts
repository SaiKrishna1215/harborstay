// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { users } from "../data";
import { expect, test } from "../fixtures";

test.describe("Signed-out access", () => {
  test("blank-or-malformed-email-never-reaches-the-api", async ({ app }) => {
    const { page, login } = app;
    await login.openFromHome();

    const loginPosts: string[] = [];
    page.on("request", (request) => {
      if (request.method() === "POST" && new URL(request.url()).pathname === "/api/auth/login") {
        loginPosts.push(request.url());
      }
    });

    // 1. Start watching requests. Activate Sign in with both fields empty.
    await login.signInButton.click();
    await expect(page).toHaveURL((url) => url.pathname === "/login");
    await expect
      .poll(() =>
        login.email.evaluate((el: HTMLInputElement) => ({
          valid: el.validity.valid,
          valueMissing: el.validity.valueMissing,
        })),
      )
      .toEqual({ valid: false, valueMissing: true });
    await expect(login.message("Invalid email or password")).toHaveCount(0);
    expect(loginPosts).toEqual([]);

    // 2. Type not-an-email into Email and whatever1 into Password. Activate Sign in.
    await login.email.fill(users.malformedEmail);
    await login.password.fill(users.anyPassword);
    await login.signInButton.click();
    await expect(page).toHaveURL((url) => url.pathname === "/login");
    await expect
      .poll(() =>
        login.email.evaluate((el: HTMLInputElement) => ({
          valid: el.validity.valid,
          typeMismatch: el.validity.typeMismatch,
        })),
      )
      .toEqual({ valid: false, typeMismatch: true });
    await expect(login.message("Invalid email or password")).toHaveCount(0);
    expect(loginPosts).toEqual([]);
  });
});
