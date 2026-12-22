// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { expect, test } from "./fixtures";

test.describe("seed", () => {
  test("seed", async ({ app }) => {
    await app.login.openFromHome();
    await expect(app.login.heading).toBeVisible();
  });
});
