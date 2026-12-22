// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { expect, test } from "../fixtures";
import { actorsFor } from "../pages/actors";

test.describe("Selection, withdraw, and cancel", () => {
  test("withdrawing-while-another-option-remains-keeps-options-received", async ({ app }) => {
    test.setTimeout(180_000);
    const { adminLogin, adminUsers, shell, login, requests, newRequest, opportunities, opportunity, newOption, myOptions, requestDetail } = app;
    const actors = actorsFor();

    // Arrange: two suppliers have each submitted one option on the same City {tag} request.
    await adminLogin.signInToAccounts();
    await adminUsers.createRoleAccount(actors.requesterEmail, "Requester");
    await adminUsers.createRoleAccount(actors.supplierEmail, "Supplier");
    await adminUsers.createRoleAccount(actors.supplierBEmail, "Supplier");
    await shell.logOutToLogin();
    await login.signInFromCurrent(actors.requesterEmail, "Your housing requests");
    await requests.startFromFirstLink();
    await newRequest.fillScoped(actors.guestName, actors.city);
    await shell.logOutToLogin();
    await login.signInFromCurrent(actors.supplierEmail, "Open opportunities");
    await opportunities.view(actors.city);
    await opportunity.addOption();
    await newOption.fillAndSubmit(actors.propertyName, actors.city);
    await shell.logOutToLogin();
    await login.signInFromCurrent(actors.supplierBEmail, "Open opportunities");
    await opportunities.view(actors.city);
    await opportunity.addOption();
    await newOption.fillAndSubmit(actors.propertyNameB, actors.city);
    await shell.logOutToLogin();
    await login.signInFromCurrent(actors.supplierEmail, "Open opportunities");

    // 1. As supplier {tag}, open My options and activate Withdraw on Property {tag}.
    await myOptions.open();
    await myOptions.row(actors.propertyName).getByRole("button", { name: "Withdraw" }).click();
    await expect(myOptions.row(actors.propertyName).locator(".badge")).toHaveText("withdrawn");

    // 2. Open Open opportunities.
    await opportunities.open();
    await expect(opportunities.row(actors.city)).toBeVisible();
    await expect(opportunities.row(actors.city).locator(".badge")).toHaveText("options received");

    // 3. Open the City {tag} opportunity.
    await opportunities.view(actors.city);
    await expect(requestDetail.badge(actors.city)).toHaveText("options received");
    await expect(opportunity.yourOption.locator(".badge")).toHaveText("withdrawn");
    await expect(opportunity.addOptionLink).toBeVisible();

    // 4. As the requester, open the request.
    await shell.logOutToLogin();
    await login.signInFromCurrent(actors.requesterEmail, "Your housing requests");
    await requests.open(actors.city);
    await expect(requestDetail.badge(actors.city)).toHaveText("options received");
    await expect(requestDetail.option(actors.propertyNameB).locator(".badge")).toHaveText("submitted");
    await expect(
      requestDetail.option(actors.propertyNameB).getByRole("button", { name: "Select this option" }),
    ).toBeVisible();
    await expect(requestDetail.option(actors.propertyName).locator(".badge")).toHaveText("withdrawn");
    await expect(
      requestDetail.option(actors.propertyName).getByRole("button", { name: "Select this option" }),
    ).toHaveCount(0);
  });
});
