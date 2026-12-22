// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { expect, test } from "../fixtures";
import { option } from "../data";
import { actorsFor } from "../pages/actors";

test.describe("Supplier options", () => {
  test("pet-and-parking-option-details-appear-only-when-offered", async ({ app }) => {
    test.setTimeout(90_000);
    const { page, newOption, myOptions, requests, requestDetail } = app;
    const actors = actorsFor();

    // Setup: supplier is on a new-option form for an open request
    await app.provisionOptionActors(actors);
    await app.submitRequesterStay(actors);
    await app.openSupplierOptionForm(actors);

    // 1. Confirm Pet policy is Not allowed and Parking is Not available.
    await expect(newOption.petPolicy.locator("option:checked")).toHaveText("Not allowed");
    await expect(newOption.parking.locator("option:checked")).toHaveText("Not available");
    await expect(newOption.field("Max pets")).toHaveCount(0);
    await expect(newOption.field("Size / breed limits")).toHaveCount(0);
    await expect(newOption.field("Pet fee")).toHaveCount(0);
    await expect(newOption.field("Spaces")).toHaveCount(0);
    await expect(page.getByRole("combobox", { name: "Type", exact: true })).toHaveCount(0);
    await expect(page.getByRole("combobox", { name: "Fee", exact: true })).toHaveCount(0);

    // 2. Set Pet policy to Allowed and Parking to Available.
    await newOption.petPolicy.selectOption({ label: "Allowed" });
    await newOption.parking.selectOption({ label: "Available" });
    await expect(newOption.field("Max pets")).toBeVisible();
    await expect(newOption.field("Size / breed limits")).toBeVisible();
    await expect(newOption.field("Pet fee")).toBeVisible();
    await expect(newOption.field("Spaces")).toBeVisible();
    const parkingType = page.getByRole("combobox", { name: "Type", exact: true });
    const parkingFee = page.getByRole("combobox", { name: "Fee", exact: true });
    await expect(parkingType).toBeVisible();
    await expect(parkingType.locator("option")).toHaveText(option.parkingTypes);
    await expect(parkingFee).toBeVisible();
    await expect(parkingFee.locator("option")).toHaveText(option.parkingFees);

    // 3. Clear Max pets and Spaces, fill the rest of a valid option named Property {tag}, and activate Submit option.
    await newOption.field("Max pets").fill("");
    await newOption.field("Spaces").fill("");
    await newOption.field("Property name").fill(actors.propertyName);
    await newOption.field("Street address").fill(option.street);
    await newOption.field("Postal code").fill(option.postalCode);
    await newOption.field("Offered rate").fill(option.rate);
    await newOption.field("Max occupancy").fill(option.maxOccupancy);
    await newOption.submitButton.click();
    await expect(newOption.field("Max pets")).toHaveValue("");
    await expect(newOption.field("Spaces")).toHaveValue("");
    await expect(newOption.required("Max pets")).toBeVisible();
    await expect(newOption.required("Spaces")).toBeVisible();
    await expect(page).toHaveURL((url) => url.pathname.endsWith("/options/new"));

    // 4. Set Max pets 2, Size / breed limits under 40 lb, Pet fee 50, Spaces 1, Type Garage, and Fee Extra fee. Activate Submit option.
    await newOption.field("Max pets").fill(option.pets.max);
    await newOption.field("Size / breed limits").fill(option.pets.limits);
    await newOption.field("Pet fee").fill(option.pets.fee);
    await newOption.field("Spaces").fill(option.pets.spaces);
    await parkingType.selectOption({ label: option.pets.type });
    await parkingFee.selectOption({ label: option.pets.feeType });
    await newOption.submitButton.click();
    await expect(page).toHaveURL((url) => url.pathname === "/options");
    await expect(myOptions.heading).toBeVisible();

    // 5. As the requester, open the request.
    await app.shell.signOutToSignIn();
    await app.login.signInExpecting(actors.requesterEmail, "Your housing requests");
    await requests.row(actors.city).getByRole("link", { name: "Open" }).click();
    await expect(page.getByRole("heading", { name: actors.propertyName })).toBeVisible();
    await expect(requestDetail.text(option.pets.summary, true)).toBeVisible();
    await expect(requestDetail.text(option.pets.parkingSummary, true)).toBeVisible();
  });
});
