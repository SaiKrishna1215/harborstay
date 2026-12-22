// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { cityName, guestName, placeHeading, propertyName, requesterEmail, supplierEmail } from "../data";
import { expect, test } from "../fixtures";

test.describe("Selection, withdraw, and cancel", () => {
  test("supplier-without-an-option-cannot-open-a-closed-request", async ({ app }) => {
    test.setTimeout(180_000);
    const { page, adminLogin, adminUsers, shell, login, requests, newRequest, opportunities, opportunity, newOption, myOptions, requestDetail } = app;
    const city = cityName();
    const cancelledCity = `${city}-cancelled`;
    const property = propertyName();
    const guest = guestName();
    const requester = requesterEmail();
    const supplier = supplierEmail();
    const supplierB = supplierEmail();

    // Arrange: City {tag} is selected. City {tag}-cancelled is cancelled with no options. Supplier {tag}-b never bid.
    await adminLogin.signInToAccounts();
    await adminUsers.createRoleAccount(requester, "Requester");
    await adminUsers.createRoleAccount(supplier, "Supplier");
    await adminUsers.createRoleAccount(supplierB, "Supplier");
    await shell.logOutToLogin();
    await login.signInFromCurrent(requester, "Your housing requests");
    await requests.startFromFirstLink();
    const requestId = await newRequest.fillScoped(guest, city);
    await requests.startFromFirstLink();
    const cancelledId = await newRequest.fillScoped(guest, cancelledCity);
    await requestDetail.cancelButton.click();
    await expect(requestDetail.badge(cancelledCity)).toHaveText("cancelled");
    await shell.logOutToLogin();
    await login.signInFromCurrent(supplier, "Open opportunities");
    await opportunities.view(city);
    await opportunity.addOption();
    await newOption.fillAndSubmit(property, city);
    await shell.logOutToLogin();
    await login.signInFromCurrent(requester, "Your housing requests");
    await requests.open(city);
    await requestDetail.option(property).getByRole("button", { name: "Select this option" }).click();
    await expect(requestDetail.selectButton).toHaveCount(0);
    await shell.logOutToLogin();

    // 1. As supplier {tag}-b, open the selected request URL directly.
    await login.signInFromCurrent(supplierB, "Open opportunities");
    await page.goto(`/opportunities/${requestId}`);
    await expect(page.getByText("You do not have access to this request", { exact: true })).toBeVisible();
    await expect(opportunity.addOptionLink).toHaveCount(0);
    await expect(page.getByText(guest, { exact: true })).toHaveCount(0);

    // 2. Still as supplier {tag}-b, open the cancelled request URL directly.
    await page.goto(`/opportunities/${cancelledId}`);
    await expect(page.getByText("You do not have access to this request", { exact: true })).toBeVisible();
    await expect(opportunity.addOptionLink).toHaveCount(0);

    // 3. As supplier {tag}, open the selected URL from View request.
    await shell.logOutToLogin();
    await login.signInFromCurrent(supplier, "Open opportunities");
    await myOptions.open();
    await myOptions.row(property).getByRole("link", { name: "View request" }).click();
    await expect(page).toHaveURL((url) => url.pathname === `/opportunities/${requestId}`);
    await expect(opportunity.heading).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: placeHeading(city), exact: true })).toBeVisible();
    await expect(page.getByText(guest, { exact: true })).toBeVisible();
  });
});
