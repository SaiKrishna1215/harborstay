// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { cityName, guestName, requesterEmail, stay } from "../data";
import { expect, test } from "../fixtures";

test.describe("Housing requests", () => {
  test("check-out-on-or-before-check-in-is-rejected", async ({ app }) => {
    const { page, adminLogin, adminUsers, login, shell, newRequest, requestDetail, requests } = app;
    const email = requesterEmail();
    const city = cityName();
    const guest = guestName();

    // Create requester {tag} through the admin UI, sign in, and open Housing needs.
    await adminLogin.ensureSignedIn();
    await adminUsers.createRequester(email, guest);
    await login.signInRequester(email);
    await shell.navLink("New request").click();

    // 1. Fill contact, destination, and budget for City {tag}.
    await newRequest.field("Full name").fill(guest);
    await newRequest.field("Phone").fill(stay.phone);
    await newRequest.field("Destination city").fill(city);
    await newRequest.field("State / region").fill(stay.state);
    await newRequest.field("Country").fill(stay.country);
    await newRequest.field("Min price").fill(stay.minPrice);
    await newRequest.field("Max price").fill(stay.maxPrice);

    // 2. Set Check-in and Check-out both to the same day. Activate Submit request.
    // exact: the check-out error text includes "check-in", so a partial label matches both dates.
    await newRequest.field("Check-in", true).fill(stay.sameDay);
    await newRequest.field("Check-out").fill(stay.sameDay);
    await newRequest.submit();
    await expect(page).toHaveURL((url) => url.pathname === "/requests/new");
    await expect(page.getByText("Check-out must be after check-in")).toBeVisible();

    // 3. Set Check-out to 2026-05-31. Activate Submit request.
    await newRequest.field("Check-out").fill(stay.beforeCheckIn);
    await newRequest.submit();
    await expect(page.getByText("Check-out must be after check-in")).toBeVisible();
    await expect(page).toHaveURL((url) => url.pathname === "/requests/new");

    // 4. Set Check-in to 2026-06-01 and Check-out to 2026-06-02.
    await newRequest.field("Check-in", true).fill(stay.checkIn);
    await newRequest.field("Check-out").fill(stay.oneNightCheckOut);
    await expect(newRequest.field("Length of stay (nights)")).toHaveValue(stay.oneNight);

    // 5. Activate Submit request.
    await newRequest.submit();
    await expect(requestDetail.heading).toBeVisible();
    await expect(requestDetail.text(stay.oneNightSummary, true)).toBeVisible();
    await expect(page.getByText("1 nights")).toHaveCount(0);

    // 6. Activate Back to requests.
    await requestDetail.backLink.click();
    const row = requests.row(city);
    await expect(row).toContainText(stay.oneNightListStay);
    await expect(row).toContainText(stay.oneNightList);
    await expect(row.getByText("1 nights")).toHaveCount(0);
  });
});
