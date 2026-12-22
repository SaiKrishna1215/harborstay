// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { expect, test } from "../fixtures";
import { actorsFor } from "../pages/actors";

test.describe("Supplier options", () => {
  test("blank-option-form-shows-required-errors", async ({ app }) => {
    test.setTimeout(90_000);
    const { page, shell, newOption, myOptions } = app;
    const actors = actorsFor();

    // Setup: open request exists and the supplier is on Submit a housing option
    await app.provisionOptionActors(actors);
    await app.submitRequesterStay(actors);
    await app.openSupplierOptionForm(actors);

    // 1. Clear Property name, Street address, City, State / region, Postal code, Country, Available from, Available to, and Offered rate.
    for (const label of [
      "Property name",
      "Street address",
      "City",
      "State / region",
      "Postal code",
      "Country",
      "Available from",
      "Available to",
      "Offered rate",
    ]) {
      await newOption.field(label).fill("");
    }

    // 2. Activate Submit option.
    await newOption.submitButton.click();
    await expect(page).toHaveURL((url) => url.pathname.endsWith("/options/new"));
    for (const label of [
      "Property name",
      "Street address",
      "City",
      "State / region",
      "Postal code",
      "Country",
      "Available from",
      "Available to",
      "Offered rate",
    ]) {
      await expect(newOption.required(label)).toBeVisible();
    }

    // 3. Open My options.
    await myOptions.open();
    await expect(shell.row(actors.city)).toHaveCount(0);
  });
});
