// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { requesterEmail } from "../data";
import { expect, test } from "../fixtures";

test.describe("Housing requests", () => {
  test("blank-housing-form-shows-required-errors", async ({ app }) => {
    const { page, adminLogin, adminUsers, login, shell, newRequest, requests } = app;
    const email = requesterEmail();

    // Create a requester with a blank name through the admin UI and sign in.
    await adminLogin.ensureSignedIn();
    await adminUsers.createRequester(email);
    await login.signInRequester(email);

    // 1. Open New request. Clear Full name and Email if they are prefilled.
    await shell.navLink("New request").click();
    await newRequest.field("Full name").fill("");
    await newRequest.field("Email").fill("");

    // 2. Activate Submit request.
    await newRequest.submit();
    await expect(page).toHaveURL((url) => url.pathname === "/requests/new");
    for (const label of [
      "Full name",
      "Email",
      "Phone",
      "Destination city",
      "State / region",
      "Country",
      "Check-in",
      "Check-out",
      "Min price",
      "Max price",
    ]) {
      await expect(newRequest.required(label)).toBeVisible();
    }

    // 3. Open My requests.
    await shell.navLink("My requests").click();
    await expect(requests.emptyState).toBeVisible();
  });
});
