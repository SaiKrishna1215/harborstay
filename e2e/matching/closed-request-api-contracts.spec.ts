// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { cityName, guestName, propertyName, requesterEmail, supplierEmail } from "../data";
import { completeOptionPayload } from "../data/payloads";
import { expect, test } from "../fixtures";

test.describe("Selection, withdraw, and cancel", () => {
  test("closed-request-api-contracts", async ({ app }) => {
    test.setTimeout(180_000);
    const { page, adminLogin, adminUsers, shell, login, requests, newRequest, opportunities, opportunity, newOption, requestDetail } = app;
    const cancelledCity = `${cityName()}-cancelled`;
    const selectedCity = `${cityName()}-selected`;
    const property = propertyName();
    const guest = guestName();
    const requester = requesterEmail();
    const supplier = supplierEmail();
    const supplierB = supplierEmail();

    await adminLogin.signInToAccounts();
    await adminUsers.createRoleAccount(requester, "Requester");
    await adminUsers.createRoleAccount(supplier, "Supplier");
    await adminUsers.createRoleAccount(supplierB, "Supplier");
    await shell.logOutToLogin();
    await login.signInFromCurrent(requester, "Your housing requests");

    // 1. As the requester, submit City {tag}-cancelled and cancel it.
    await requests.startFromFirstLink();
    const cancelledId = await newRequest.fillScoped(guest, cancelledCity);
    await requestDetail.cancelButton.click();
    await expect(requestDetail.badge(cancelledCity)).toHaveText("cancelled");

    // 2. PATCH /api/requests/{cancelledId}/cancel.
    const cancelAgain = await page.request.patch(`/api/requests/${cancelledId}/cancel`);
    expect(cancelAgain.status()).toBe(400);
    expect(await cancelAgain.json()).toEqual({ error: "This request can no longer be cancelled" });

    // 3. As the supplier, POST /api/requests/{cancelledId}/options with a complete option payload.
    await shell.logOutToLogin();
    await login.signInFromCurrent(supplier, "Open opportunities");
    const cancelledOption = await page.request.post(`/api/requests/${cancelledId}/options`, {
      data: completeOptionPayload(cancelledCity, property),
    });
    expect(cancelledOption.status()).toBe(400);
    expect(await cancelledOption.json()).toEqual({ error: "This request is no longer accepting options" });

    // 4. As the requester, submit City {tag}-selected. As the supplier, submit Property {tag}. As the requester, select that option and keep its id.
    await shell.logOutToLogin();
    await login.signInFromCurrent(requester, "Your housing requests");
    await requests.startFromFirstLink();
    const selectedId = await newRequest.fillScoped(guest, selectedCity);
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
    const selectedDetail = await page.request.get(`/api/requests/${selectedId}`);
    const selectedBody = await selectedDetail.json();
    const optionId = selectedBody.options.find((entry: { propertyName: string; id: string }) => entry.propertyName === property)?.id;
    expect(optionId).toBeTruthy();

    // 5. POST /api/requests/{selectedId}/select-option with that option id.
    const selectAgain = await page.request.post(`/api/requests/${selectedId}/select-option`, {
      data: { optionId },
    });
    expect(selectAgain.status()).toBe(400);
    expect(await selectAgain.json()).toEqual({ error: "An option cannot be selected for this request" });

    // 6. PATCH /api/requests/{selectedId}/cancel.
    const cancelSelected = await page.request.patch(`/api/requests/${selectedId}/cancel`);
    expect(cancelSelected.status()).toBe(400);
    expect(await cancelSelected.json()).toEqual({ error: "This request can no longer be cancelled" });

    // 7. As a second supplier who never bid, POST /api/requests/{selectedId}/options with a complete option payload.
    await shell.logOutToLogin();
    await login.signInFromCurrent(supplierB, "Open opportunities");
    const outsiderOption = await page.request.post(`/api/requests/${selectedId}/options`, {
      data: completeOptionPayload(selectedCity, `${property}-b`),
    });
    expect(outsiderOption.status()).toBe(400);
    expect(await outsiderOption.json()).toEqual({ error: "This request is no longer accepting options" });
  });
});
