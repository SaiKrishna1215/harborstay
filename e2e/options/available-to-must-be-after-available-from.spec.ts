// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { expect, test } from "../fixtures";
import { option } from "../data";
import { actorsFor } from "../pages/actors";

test.describe("Supplier options", () => {
  test("available-to-must-be-after-available-from", async ({ app }) => {
    test.setTimeout(90_000);
    const { page, shell, newOption, myOptions } = app;
    const actors = actorsFor();

    // Setup: supplier is on the new-option form for the open City {tag} request
    await app.provisionOptionActors(actors);
    await app.submitRequesterStay(actors);
    await app.openSupplierOptionForm(actors);

    // 1. Fill property name Property {tag}, street 100 Congress Ave, and postal code 78701. Set Offered rate to 4200 and Max occupancy to 4.
    await newOption.field("Property name").fill(actors.propertyName);
    await newOption.field("Street address").fill(option.street);
    await newOption.field("Postal code").fill(option.postalCode);
    await newOption.field("Offered rate").fill(option.rate);
    await newOption.field("Max occupancy").fill(option.maxOccupancy);

    // 2. Set Available from and Available to both to the check-in date. Activate Submit option.
    await newOption.field("Available from").fill(option.availableFrom);
    await newOption.field("Available to").fill(option.availableFrom);
    await newOption.submitButton.click();
    await expect(page.getByText("Must be after available from")).toBeVisible();
    await expect(page).toHaveURL(/\/options\/new$/);

    // 3. Set Available to to 2026-06-08. Activate Submit option.
    await newOption.field("Available to").fill(option.availableTo);
    await expect(newOption.field("Available to")).toHaveValue(option.availableTo);
    await newOption.submitButton.click();
    await expect(page.getByText("Must be after available from")).toHaveCount(0);
    await expect(page).toHaveURL((url) => url.pathname === "/options", { timeout: 15_000 });
    await expect(myOptions.heading).toBeVisible();
    await expect(shell.row(actors.propertyName).getByText("submitted", { exact: true })).toBeVisible();
  });
});
