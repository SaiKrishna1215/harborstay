// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { cityName, guestName, requesterEmail, supplierEmail } from "../data";
import { expect, test } from "../fixtures";
import { actorsFor } from "../pages/actors";

test.describe("Selection, withdraw, and cancel", () => {
  test("selecting-one-option-declines-the-other", async ({ app }) => {
    test.setTimeout(180_000);
    const { adminLogin, adminUsers, shell, login, requests, newRequest, opportunities, opportunity, newOption, myOptions, requestDetail } = app;
    const actors = actorsFor();
    const city = actors.city;
    const property = actors.propertyName;
    const otherProperty = actors.propertyNameB;
    const guest = actors.guestName;
    const requester = actors.requesterEmail;
    const supplier = actors.supplierEmail;
    const supplierB = actors.supplierBEmail;

    // Arrange: two suppliers each submit one option on the same City {tag} request.
    await adminLogin.signInToAccounts();
    await adminUsers.createRoleAccount(requester, "Requester");
    await adminUsers.createRoleAccount(supplier, "Supplier");
    await adminUsers.createRoleAccount(supplierB, "Supplier");
    await shell.logOutToLogin();
    await login.signInFromCurrent(requester, "Your housing requests");
    await requests.startFromFirstLink();
    await newRequest.fillScoped(guest, city);
    await shell.logOutToLogin();
    await login.signInFromCurrent(supplier, "Open opportunities");
    await opportunities.view(city);
    await opportunity.addOption();
    await newOption.fillAndSubmit(property, city);
    await shell.logOutToLogin();
    await login.signInFromCurrent(supplierB, "Open opportunities");
    await opportunities.view(city);
    await opportunity.addOption();
    await newOption.fillAndSubmit(otherProperty, city);
    await shell.logOutToLogin();
    await login.signInFromCurrent(requester, "Your housing requests");

    // 1. As the requester, open City {tag}.
    await requests.open(city);
    await expect(requestDetail.option(property).locator(".badge")).toHaveText("submitted");
    await expect(requestDetail.option(otherProperty).locator(".badge")).toHaveText("submitted");
    await expect(requestDetail.badge(city)).toHaveText("options received");

    // 2. Activate Select this option on Property {tag}.
    await requestDetail.option(property).getByRole("button", { name: "Select this option" }).click();
    await expect(requestDetail.option(property).locator(".badge")).toHaveText("selected");
    await expect(requestDetail.option(otherProperty).locator(".badge")).toHaveText("declined");
    await expect(requestDetail.badge(city)).toHaveText("selected");
    await expect(requestDetail.selectButton).toHaveCount(0);

    // 3. As supplier {tag}-b, open Open opportunities.
    await shell.logOutToLogin();
    await login.signInFromCurrent(supplierB, "Open opportunities");
    await opportunities.expectCitiesAbsent([city]);

    // 4. Open My options.
    await myOptions.open();
    await expect(myOptions.row(otherProperty).locator(".badge")).toHaveText("declined");
    await expect(myOptions.row(otherProperty).getByRole("button", { name: "Withdraw" })).toHaveCount(0);

    // 5. As supplier {tag}, open Open opportunities.
    await shell.logOutToLogin();
    await login.signInFromCurrent(supplier, "Open opportunities");
    await opportunities.expectCitiesAbsent([city]);

    // 6. Open My options.
    await myOptions.open();
    await expect(myOptions.row(property).locator(".badge")).toHaveText("selected");
  });
});
