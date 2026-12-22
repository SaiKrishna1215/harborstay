// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { cityName, guestName, propertyName, requesterEmail, supplierEmail, option } from "../data";
import { expect, test } from "../fixtures";

test.describe("Selection, withdraw, and cancel", () => {
  test("withdrawing-the-last-option-reopens-the-request", async ({ app }) => {
    test.setTimeout(180_000);
    const { adminLogin, adminUsers, shell, login, requests, newRequest, opportunities, opportunity, newOption, myOptions, requestDetail } = app;
    const city = cityName();
    const property = propertyName();
    const replacement = `${property} ${option.replacementSuffix}`;
    const guest = guestName();
    const requester = requesterEmail();
    const supplier = supplierEmail();

    // Arrange: one supplier has the only submitted option on an options received request.
    await adminLogin.signInToAccounts();
    await adminUsers.createRoleAccount(requester, "Requester");
    await adminUsers.createRoleAccount(supplier, "Supplier");
    await shell.logOutToLogin();
    await login.signInFromCurrent(requester, "Your housing requests");
    await requests.startFromFirstLink();
    await newRequest.fillScoped(guest, city);
    await shell.logOutToLogin();
    await login.signInFromCurrent(supplier, "Open opportunities");
    await opportunities.view(city);
    await opportunity.addOption();
    await newOption.fillAndSubmit(property, city);

    // 1. As the supplier, open My options and activate Withdraw on Property {tag}.
    await myOptions.open();
    await myOptions.row(property).getByRole("button", { name: "Withdraw" }).click();
    await expect(myOptions.row(property).locator(".badge")).toHaveText("withdrawn");
    await expect(myOptions.row(property).getByRole("button", { name: "Withdraw" })).toHaveCount(0);

    // 2. Open the City {tag} opportunity.
    await myOptions.row(property).getByRole("link", { name: "View request" }).click();
    await expect(requestDetail.badge(city)).toHaveText("open");
    await expect(opportunity.yourOption.locator(".badge")).toHaveText("withdrawn");
    await expect(opportunity.addOptionLink).toBeVisible();

    // 3. Submit a new option named Property {tag} again with the standard property fields.
    await opportunity.addOption();
    await newOption.fillAndSubmit(replacement, city);
    await expect(myOptions.row(replacement).locator(".badge")).toHaveText("submitted");
    await expect(myOptions.row(property).locator(".badge")).toHaveText("withdrawn");

    // 4. Reopen the City {tag} opportunity from View request on the new submitted row.
    await myOptions.row(replacement).getByRole("link", { name: "View request" }).click();
    await expect(requestDetail.badge(city)).toHaveText("options received");
    await expect(opportunity.yourOption).toContainText(replacement);
    await expect(opportunity.yourOption.locator(".badge")).toHaveText("submitted");
    await expect(opportunity.yourOption.getByText(property, { exact: true })).toHaveCount(0);
    await expect(opportunity.addOptionLink).toHaveCount(0);

    // 5. As the requester, open the request.
    await shell.logOutToLogin();
    await login.signInFromCurrent(requester, "Your housing requests");
    await requests.open(city);
    await expect(requestDetail.badge(city)).toHaveText("options received");
    await expect(requestDetail.option(replacement).locator(".badge")).toHaveText("submitted");
    await expect(
      requestDetail.option(replacement).getByRole("button", { name: "Select this option" }),
    ).toBeVisible();
    await expect(requestDetail.option(property).getByRole("button", { name: "Select this option" })).toHaveCount(0);
  });
});
