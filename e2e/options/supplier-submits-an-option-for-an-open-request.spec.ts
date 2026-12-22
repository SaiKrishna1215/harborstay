// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { expect, test } from "../fixtures";
import { contactLine, optionAddress, placeHeading, stay, option } from "../data";
import { actorsFor } from "../pages/actors";

test.describe("Supplier options", () => {
  test("supplier-submits-an-option-for-an-open-request", async ({ app }) => {
    test.setTimeout(90_000);
    const { page, shell, opportunity, newOption, myOptions, requestDetail, requests } = app;
    const actors = actorsFor();

    // Setup: admin creates this run's requester and supplier
    await app.provisionOptionActors(actors);

    // 1. As the requester, submit the standard request for City {tag} and log out.
    await app.submitRequesterStay(actors);

    // 2. Sign in as the supplier. On Open opportunities, find the row for City {tag}.
    await app.login.signInExpecting(actors.supplierEmail, "Open opportunities");
    const opportunityRow = shell.row(actors.city);
    await expect(opportunityRow.getByText("open", { exact: true })).toBeVisible();
    await expect(opportunityRow).toContainText(stay.opportunityGuests);
    await expect(opportunityRow).toContainText(stay.opportunityBudget);
    await expect(opportunityRow.getByRole("link", { name: "View" })).toBeVisible();

    // 3. Activate View on that row.
    await opportunityRow.getByRole("link", { name: "View" }).click();
    await expect(opportunity.heading).toBeVisible();
    await expect(page.getByRole("heading", { name: placeHeading(actors.city) })).toBeVisible();
    await expect(page.getByText(actors.guestName, { exact: true })).toBeVisible();
    await expect(page.getByText(contactLine(actors.requesterEmail))).toBeVisible();
    await expect(page.getByText(stay.staySummary, { exact: true })).toBeVisible();
    await expect(opportunity.addOptionLink).toBeVisible();

    // 4. Activate Add an option.
    await opportunity.addOption();
    await newOption.waitUntilPrefilled(actors.city);
    await expect(page.getByRole("heading", { name: placeHeading(actors.city) })).toBeVisible();
    await expect(page.getByText(actors.guestName, { exact: true })).toBeVisible();
    await expect(newOption.field("Rate type").locator("option:checked")).toHaveText(option.rateType);
    await expect(newOption.field("Currency")).toHaveValue(option.currency);
    await expect(newOption.field("Bedrooms")).toHaveValue(option.bedrooms);
    await expect(newOption.field("Bathrooms")).toHaveValue(option.bathrooms);
    await expect(newOption.field("Furnished").locator("option:checked")).toHaveText(option.furnished);
    await expect(newOption.wifi).toBeChecked();
    await expect(newOption.field("Housekeeping offered").locator("option:checked")).toHaveText(option.housekeeping);
    await expect(newOption.submitButton).toBeVisible();

    // 5. Type Property {tag} into Property name, 100 Congress Ave into Street address, 12B into Unit / apartment, and 78701 into Postal code. Set Offered rate to 4200, Included in the rate to utilities, and Max occupancy to 4. Type Walk to the office into Supplier notes.
    await newOption.fillStandard(actors.propertyName);

    // 6. Activate Submit option.
    await newOption.submitButton.click();
    await expect(page).toHaveURL((url) => url.pathname === "/options");
    await expect(myOptions.heading).toBeVisible();
    const submitted = shell.row(actors.propertyName);
    await expect(submitted).toContainText(actors.propertyName);
    await expect(submitted).toContainText(placeHeading(actors.city));
    await expect(submitted).toContainText(actors.city);
    await expect(submitted).toContainText(option.dateFromDisplay);
    await expect(submitted).toContainText(option.dateToDisplay);
    await expect(submitted).toContainText(option.rateSummary);
    await expect(submitted.getByText("submitted", { exact: true })).toBeVisible();
    await expect(submitted.getByRole("link", { name: "View request" })).toBeVisible();
    await expect(submitted.getByRole("button", { name: "Withdraw" })).toBeVisible();

    // 7. Reload.
    await page.reload();
    await expect(myOptions.heading).toBeVisible();
    await expect(shell.row(actors.propertyName).getByText("submitted", { exact: true })).toBeVisible();

    // 8. Activate View request.
    await shell.row(actors.propertyName).getByRole("link", { name: "View request" }).click();
    const yourOption = opportunity.yourOptionHeading.locator("..");
    await expect(opportunity.yourOptionHeading).toBeVisible();
    await expect(yourOption).toContainText(actors.propertyName);
    await expect(yourOption).toContainText("submitted");
    await expect(opportunity.addOptionLink).toHaveCount(0);

    // 9. Log out. Sign in as the requester and open the City {tag} request.
    await shell.signOutToSignIn();
    await app.login.signInExpecting(actors.requesterEmail, "Your housing requests");
    await requests.row(actors.city).getByRole("link", { name: "Open" }).click();
    await expect(requestDetail.text("options received", true)).toBeVisible();
    await expect(page.getByRole("heading", { name: actors.propertyName })).toBeVisible();
    await expect(requestDetail.text(optionAddress(actors.city))).toBeVisible();
    await expect(requestDetail.text("submitted", true)).toBeVisible();
    await expect(requestDetail.text(option.rateSummary)).toBeVisible();
    await expect(requestDetail.selectButton).toBeVisible();
    await expect(requestDetail.cancelButton).toBeVisible();
  });
});
