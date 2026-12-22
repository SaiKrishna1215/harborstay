// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { cityName, guestName, propertyName, requesterEmail, supplierEmail } from "../data";
import { expect, test } from "../fixtures";

test.describe("Selection, withdraw, and cancel", () => {
  test("cancel-is-available-while-open-and-blocked-after-selection", async ({ app }) => {
    test.setTimeout(180_000);
    const { page, adminLogin, adminUsers, shell, login, requests, newRequest, opportunities, opportunity, newOption, requestDetail } = app;
    const openCity = `${cityName()}-open`;
    const selectedCity = `${cityName()}-selected`;
    const property = propertyName();
    const guest = guestName();
    const requester = requesterEmail();
    const supplier = supplierEmail();

    // Arrange: admin creates the requester and supplier.
    await adminLogin.signInToAccounts();
    await adminUsers.createRoleAccount(requester, "Requester");
    await adminUsers.createRoleAccount(supplier, "Supplier");
    await shell.logOutToLogin();
    await login.signInFromCurrent(requester, "Your housing requests");

    // 1. Submit a standard request for City {tag}-open and activate Cancel request.
    await requests.startFromFirstLink();
    const openRequestId = await newRequest.fillScoped(guest, openCity);
    await requestDetail.cancelButton.click();
    await expect(requestDetail.badge(openCity)).toHaveText("cancelled");
    await expect(requestDetail.cancelButton).toHaveCount(0);
    await expect(requestDetail.emptyOptions).toHaveCount(0);
    await expect(page.getByText("Suppliers can respond while this request is open.")).toHaveCount(0);

    // 2. From the requester session, PATCH /api/requests/{openRequestId}/cancel again.
    const cancelAgain = await page.request.patch(`/api/requests/${openRequestId}/cancel`);
    expect(cancelAgain.status()).toBe(400);
    expect(await cancelAgain.json()).toEqual({ error: "This request can no longer be cancelled" });

    // 3. Submit a second request for City {tag}-selected. As the supplier, submit the standard option. As the requester, select it.
    await requests.startFromFirstLink();
    await newRequest.fillScoped(guest, selectedCity);
    await shell.logOutToLogin();
    await login.signInFromCurrent(supplier, "Open opportunities");
    await opportunities.view(selectedCity);
    await opportunity.addOption();
    await newOption.fillAndSubmit(property, selectedCity);
    await shell.logOutToLogin();
    await login.signInFromCurrent(requester, "Your housing requests");
    await requests.open(selectedCity);
    await requestDetail.option(property).getByRole("button", { name: "Select this option" }).click();
    await expect(requestDetail.badge(selectedCity)).toHaveText("selected");
    await expect(requestDetail.cancelButton).toHaveCount(0);

    // 4. As the supplier, confirm City {tag}-open is not on Open opportunities and City {tag}-selected is not on Open opportunities.
    await shell.logOutToLogin();
    await login.signInFromCurrent(supplier, "Open opportunities");
    await opportunities.expectCitiesAbsent([openCity, selectedCity]);
  });
});
