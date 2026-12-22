// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { expect, test } from "../fixtures";
import { option } from "../data";
import { actorsFor } from "../pages/actors";

test.describe("Supplier options", () => {
  test("supplier-cannot-submit-a-second-active-option", async ({ app }) => {
    test.setTimeout(90_000);
    const { page, shell, opportunities, opportunity, newOption, myOptions } = app;
    const actors = actorsFor();
    const secondProperty = `${option.otherPrefix} ${actors.propertyName}`;

    // Setup: supplier already has a submitted option on the City {tag} request
    await app.provisionOptionActors(actors);
    await app.submitRequesterStay(actors);
    await app.openSupplierOptionForm(actors);
    await newOption.fillStandard(actors.propertyName);
    await newOption.submitButton.click();
    await expect(page).toHaveURL((url) => url.pathname === "/options");
    await opportunities.open();

    // 1. As the supplier, open the City {tag} opportunity from Open opportunities.
    await shell.row(actors.city).getByRole("link", { name: "View" }).click();
    const yourOption = opportunity.yourOptionHeading.locator("..");
    await expect(opportunity.yourOptionHeading).toBeVisible();
    await expect(yourOption).toContainText(actors.propertyName);
    await expect(yourOption).toContainText("submitted");
    await expect(opportunity.addOptionLink).toHaveCount(0);

    // 2. Open /opportunities/{requestId}/options/new for that request.
    const requestId = new URL(page.url()).pathname.split("/").pop();
    await page.goto(`/opportunities/${requestId}/options/new`);
    await expect(newOption.heading).toBeVisible();
    await newOption.field("Property name").fill(secondProperty);
    await newOption.field("Street address").fill(option.alternateStreet);
    await newOption.field("Postal code").fill(option.postalCode);
    await newOption.field("Offered rate").fill(option.alternateRate);
    await newOption.submitButton.click();
    await expect(page.getByText("You have already submitted an option for this request")).toBeVisible();
    await myOptions.open();
    await expect(shell.row(actors.city)).toHaveCount(1);
    await expect(shell.row(actors.city).getByText("submitted", { exact: true })).toBeVisible();
    await expect(shell.row(secondProperty)).toHaveCount(0);

    // 3. On Open opportunities, the City {tag} row now shows status options received.
    await opportunities.open();
    await expect(shell.row(actors.city).getByText("options received", { exact: true })).toBeVisible();
  });
});
