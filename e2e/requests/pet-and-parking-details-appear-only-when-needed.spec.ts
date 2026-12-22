// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { cityName, guestName, requesterEmail, stay } from "../data";
import { expect, test } from "../fixtures";

test.describe("Housing requests", () => {
  test("pet-and-parking-details-appear-only-when-needed", async ({ app }) => {
    const { adminLogin, adminUsers, login, shell, newRequest, requestDetail } = app;
    const email = requesterEmail();
    const city = cityName();
    const guest = guestName();

    // Create requester {tag} through the admin UI, sign in, and open Housing needs.
    await adminLogin.ensureSignedIn();
    await adminUsers.createRequester(email, guest);
    await login.signInRequester(email);
    await shell.navLink("New request").click();

    // 1. Confirm Bringing pets and Parking needed are No.
    await expect(newRequest.field("Bringing pets")).toHaveValue("no");
    await expect(newRequest.field("Parking needed")).toHaveValue("no");
    // exact: "Count" is inside "Country", and "Type" is inside "Rate type".
    await expect(newRequest.petCount).toHaveCount(0);
    await expect(newRequest.petType).toHaveCount(0);
    await expect(newRequest.field("Breed")).toHaveCount(0);
    await expect(newRequest.field("Weight")).toHaveCount(0);
    await expect(newRequest.field("Spaces")).toHaveCount(0);
    await expect(newRequest.parkingType).toHaveCount(0);

    // 2. Set Bringing pets to Yes and Parking needed to Yes.
    await newRequest.field("Bringing pets").selectOption({ label: "Yes" });
    await newRequest.field("Parking needed").selectOption({ label: "Yes" });
    await expect(newRequest.petCount).toBeVisible();
    await expect(newRequest.petType).toBeVisible();
    await expect(newRequest.field("Breed")).toBeVisible();
    await expect(newRequest.field("Weight")).toBeVisible();
    await expect(newRequest.field("Spaces")).toBeVisible();
    await expect(newRequest.parkingType).toBeVisible();

    // 3. Fill the rest of a valid standard request for City {tag}. Leave Type, Breed, and Weight empty. Activate Submit request.
    await newRequest.fillContactAndStay({ guest, city, comments: stay.comments });
    await expect(newRequest.petCount).toHaveValue("1");
    await expect(newRequest.field("Spaces")).toHaveValue("1");
    await expect(newRequest.parkingType).toHaveValue("either");
    await newRequest.submit();
    await expect(app.page).toHaveURL(/\/requests\/new$/);
    await expect(newRequest.petType.locator("..")).toContainText("Required");
    await expect(newRequest.fieldError("Breed")).toContainText("Required");
    await expect(newRequest.fieldError("Weight")).toContainText("Required");

    // 4. Set Type dog, Breed terrier, Weight 20 lb, and parking Type Covered. Activate Submit request.
    await newRequest.petType.fill(stay.pets.type);
    await newRequest.field("Breed").fill(stay.pets.breed);
    await newRequest.field("Weight").fill(stay.pets.weight);
    await newRequest.parkingType.selectOption({ label: stay.parking.type });
    await newRequest.submit();
    await expect(requestDetail.heading).toBeVisible();
    await expect(requestDetail.text(stay.pets.summary)).toBeVisible();
    await expect(requestDetail.text(stay.parking.summary)).toBeVisible();
  });
});
