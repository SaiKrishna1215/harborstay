// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { cityName, guestName, propertyName, requesterEmail, supplierEmail } from "../data";
import { expect, test } from "../fixtures";

test.describe("Selection, withdraw, and cancel", () => {
  test("cancelling-declines-submitted-options-and-removes-the-opportunity", async ({ app }) => {
    test.setTimeout(180_000);
    const { page, adminLogin, adminUsers, shell, login, requests, newRequest, opportunities, opportunity, newOption, myOptions, requestDetail } = app;
    const city = cityName();
    const property = propertyName();
    const guest = guestName();
    const requester = requesterEmail();
    const supplier = supplierEmail();
    const supplierB = supplierEmail();

    // Arrange: City {tag} is options received with one submitted option. Supplier {tag}-b has not bid.
    await adminLogin.signInToAccounts();
    await adminUsers.createRoleAccount(requester, "Requester");
    await adminUsers.createRoleAccount(supplier, "Supplier");
    await adminUsers.createRoleAccount(supplierB, "Supplier");
    await shell.logOutToLogin();
    await login.signInFromCurrent(requester, "Your housing requests");
    await requests.startFromFirstLink();
    const requestId = await newRequest.fillScoped(guest, city);
    await shell.logOutToLogin();
    await login.signInFromCurrent(supplier, "Open opportunities");
    await opportunities.view(city);
    await opportunity.addOption();
    await newOption.fillAndSubmit(property, city);
    await shell.logOutToLogin();
    await login.signInFromCurrent(requester, "Your housing requests");

    // 1. As the requester, open City {tag} and activate Cancel request. There is no confirmation dialog.
    await requests.open(city);
    await requestDetail.cancelButton.click();
    await expect(requestDetail.badge(city)).toHaveText("cancelled");
    await expect(requestDetail.option(property).locator(".badge")).toHaveText("declined");
    await expect(requestDetail.cancelButton).toHaveCount(0);
    await expect(requestDetail.selectButton).toHaveCount(0);

    // 2. Reload, then return to My requests.
    await page.reload();
    await shell.navLink("My requests").click();
    await expect(requests.heading).toBeVisible();
    await expect(requests.row(city).locator(".badge")).toHaveText("cancelled");

    // 3. As supplier {tag}, open Open opportunities.
    await shell.logOutToLogin();
    await login.signInFromCurrent(supplier, "Open opportunities");
    await opportunities.expectCitiesAbsent([city]);

    // 4. Open My options and activate View request for the declined offer.
    await myOptions.open();
    await myOptions.row(property).getByRole("link", { name: "View request" }).click();
    await expect(opportunity.heading).toBeVisible();
    await expect(requestDetail.badge(city)).toHaveText("cancelled");
    await expect(opportunity.addOptionLink).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Withdraw" })).toHaveCount(0);

    // 5. As supplier {tag}-b, open Open opportunities.
    await shell.logOutToLogin();
    await login.signInFromCurrent(supplierB, "Open opportunities");
    await opportunities.expectCitiesAbsent([city]);

    // 6. Still as supplier {tag}-b, open /opportunities/{requestId} directly.
    await page.goto(`/opportunities/${requestId}`);
    await expect(page.getByText("You do not have access to this request", { exact: true })).toBeVisible();
    await expect(opportunity.addOptionLink).toHaveCount(0);
    await expect(page.getByText(guest, { exact: true })).toHaveCount(0);
  });
});
