// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { cityName, guestName, requesterEmail, stay } from "../data";
import { expect, test } from "../fixtures";

test.describe("Housing requests", () => {
  test("max-price-below-min-price-is-rejected", async ({ app }) => {
    const { page, adminLogin, adminUsers, login, shell, newRequest, requestDetail } = app;
    const email = requesterEmail();
    const city = cityName();
    const guest = guestName();

    // Create requester {tag} through the admin UI, sign in, and open Housing needs.
    await adminLogin.ensureSignedIn();
    await adminUsers.createRequester(email, guest);
    await login.signInRequester(email);
    await shell.navLink("New request").click();

    // 1. Fill a valid contact and stay for City {tag}. Set Min price to 5000 and Max price to 3500. Activate Submit request.
    await newRequest.field("Full name").fill(guest);
    await newRequest.field("Phone").fill(stay.phone);
    await newRequest.field("Destination city").fill(city);
    await newRequest.field("State / region").fill(stay.state);
    await newRequest.field("Country").fill(stay.country);
    await newRequest.field("Check-in").fill(stay.checkIn);
    await newRequest.field("Check-out").fill(stay.checkOut);
    await newRequest.field("Min price").fill(stay.swappedMinPrice);
    await newRequest.field("Max price").fill(stay.swappedMaxPrice);
    await newRequest.submit();
    await expect(page).toHaveURL(/\/requests\/new$/);
    await expect(page.getByText("Max must be greater than or equal to min")).toBeVisible();

    // 2. Set Max price to 5000. Activate Submit request.
    await newRequest.field("Max price").fill(stay.swappedMinPrice);
    await newRequest.submit();
    await expect(requestDetail.heading).toBeVisible();
    await expect(requestDetail.text(stay.equalBudget)).toBeVisible();
    await expect(requestDetail.text("open", true)).toBeVisible();
  });
});
