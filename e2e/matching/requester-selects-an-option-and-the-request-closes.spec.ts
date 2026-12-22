// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { cityName, guestName, propertyName, requesterEmail, supplierEmail } from "../data";
import { completeOptionPayload } from "../data/payloads";
import { expect, test } from "../fixtures";

test.describe("Selection, withdraw, and cancel", () => {
  test("requester-selects-an-option-and-the-request-closes", async ({ app }) => {
    test.setTimeout(180_000);
    const { page, adminLogin, adminUsers, shell, login, requests, newRequest, opportunities, opportunity, newOption, myOptions, requestDetail } = app;
    const city = cityName();
    const property = propertyName();
    const guest = guestName();
    const requester = requesterEmail();
    const supplier = supplierEmail();

    // Arrange: admin creates the requester and supplier. Requester submits the standard request. Supplier submits the standard option.
    await adminLogin.signInToAccounts();
    await adminUsers.createRoleAccount(requester, "Requester");
    await adminUsers.createRoleAccount(supplier, "Supplier");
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

    // 1. As the requester, open the City {tag} request.
    await requests.open(city);
    await expect(requestDetail.badge(city)).toHaveText("options received");
    await expect(requestDetail.option(property).getByRole("button", { name: "Select this option" })).toBeVisible();

    // 2. Activate Select this option. There is no confirmation dialog.
    await requestDetail.option(property).getByRole("button", { name: "Select this option" }).click();
    await expect(requestDetail.badge(city)).toHaveText("selected");
    await expect(requestDetail.option(property).locator(".badge")).toHaveText("selected");
    await expect(requestDetail.cancelButton).toHaveCount(0);
    await expect(requestDetail.selectButton).toHaveCount(0);

    const detail = await page.request.get(`/api/requests/${requestId}`);
    const detailBody = await detail.json();
    const optionId = detailBody.options.find((entry: { propertyName: string; id: string }) => entry.propertyName === property)?.id;
    expect(optionId).toBeTruthy();

    // 3. Reload.
    await page.reload();
    await expect(requestDetail.badge(city)).toHaveText("selected");
    await expect(requestDetail.option(property).locator(".badge")).toHaveText("selected");

    // 4. From the requester session, PATCH /api/requests/{id}/cancel.
    const cancelResponse = await page.request.patch(`/api/requests/${requestId}/cancel`);
    expect(cancelResponse.status()).toBe(400);
    expect(await cancelResponse.json()).toEqual({ error: "This request can no longer be cancelled" });

    // 5. From the same session, POST /api/requests/{id}/select-option with the chosen option id.
    const selectResponse = await page.request.post(`/api/requests/${requestId}/select-option`, {
      data: { optionId },
    });
    expect(selectResponse.status()).toBe(400);
    expect(await selectResponse.json()).toEqual({ error: "An option cannot be selected for this request" });

    // 6. Log out. Sign in as the supplier and open Open opportunities.
    await shell.logOutToLogin();
    await login.signInFromCurrent(supplier, "Open opportunities");
    await opportunities.expectCitiesAbsent([city]);

    // 7. Open My options.
    await myOptions.open();
    await expect(myOptions.row(property).locator(".badge")).toHaveText("selected");
    await expect(myOptions.row(property).getByRole("button", { name: "Withdraw" })).toHaveCount(0);

    // 8. Activate View request.
    await myOptions.row(property).getByRole("link", { name: "View request" }).click();
    await expect(requestDetail.badge(city)).toHaveText("selected");
    await expect(opportunity.addOptionLink).toHaveCount(0);

    // 9. From the supplier session, POST /api/requests/{id}/options with a complete option payload.
    const optionResponse = await page.request.post(`/api/requests/${requestId}/options`, {
      data: completeOptionPayload(city, `${property} closed`),
    });
    expect(optionResponse.status()).toBe(400);
    expect(await optionResponse.json()).toEqual({ error: "This request is no longer accepting options" });
  });
});
