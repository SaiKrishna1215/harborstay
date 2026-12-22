// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { cityName, contactLine, guestName, requesterEmail, stay } from "../data";
import { expect, test } from "../fixtures";

test.describe("Housing requests", () => {
  test("requester-submits-a-seven-night-stay", async ({ app }) => {
    const { page, adminLogin, adminUsers, login, shell, newRequest, requestDetail, requests } = app;
    const email = requesterEmail();
    const city = cityName();
    const guest = guestName();

    // Create requester {tag} through the admin UI and sign in.
    await adminLogin.ensureSignedIn();
    await adminUsers.createRequester(email, guest);
    await login.signInRequester(email);

    // 1. Activate New request.
    await shell.navLink("New request").click();
    await expect(page).toHaveURL((url) => url.pathname === "/requests/new");
    await expect(newRequest.heading).toBeVisible();
    for (const section of [
      "Contact",
      "Stay",
      "Unit",
      "Budget",
      "Amenities and housekeeping",
      "Pets",
      "Parking",
      "Other",
    ]) {
      await expect(newRequest.section(section)).toBeVisible();
    }
    await expect(newRequest.field("Email")).toHaveValue(email);
    await expect(newRequest.field("Full name")).toHaveValue(guest);
    await expect(newRequest.field("Units needed")).toHaveValue(stay.defaults.units);
    await expect(newRequest.field("Adults")).toHaveValue(stay.defaults.adults);
    await expect(newRequest.field("Children")).toHaveValue(stay.defaults.children);
    await expect(newRequest.field("Bedrooms")).toHaveValue(stay.defaults.bedrooms);
    await expect(newRequest.field("Bathrooms")).toHaveValue(stay.defaults.bathrooms);
    await expect(newRequest.field("Furnished")).toHaveValue(stay.defaults.furnished);
    await expect(newRequest.field("Rate type")).toHaveValue(stay.defaults.rateType);
    await expect(newRequest.field("Currency")).toHaveValue(stay.defaults.currency);
    await expect(newRequest.field("Housekeeping")).toHaveValue(stay.defaults.housekeeping);
    await expect(newRequest.field("Bringing pets")).toHaveValue(stay.defaults.pets);
    await expect(newRequest.field("Parking needed")).toHaveValue(stay.defaults.parking);
    // exact: "Count" is inside "Country", and "Type" is inside "Rate type".
    await expect(newRequest.petCount).toHaveCount(0);
    await expect(newRequest.petType).toHaveCount(0);
    await expect(newRequest.field("Breed")).toHaveCount(0);
    await expect(newRequest.field("Weight")).toHaveCount(0);
    await expect(newRequest.field("Spaces")).toHaveCount(0);
    await expect(newRequest.parkingType).toHaveCount(0);
    await expect(newRequest.submitButton).toBeVisible();

    // 2. Set Full name, Phone, Company, Destination city, State / region, Country, and Preferred neighborhood.
    await newRequest.field("Full name").fill(guest);
    await newRequest.field("Phone").fill(stay.phone);
    await newRequest.field("Company (optional)").fill(stay.company);
    await newRequest.field("Destination city").fill(city);
    await newRequest.field("State / region").fill(stay.state);
    await newRequest.field("Country").fill(stay.country);
    await newRequest.field("Preferred neighborhood or landmark (optional)").fill(stay.neighborhood);

    // 3. Set Check-in and Check-out to the standard stay.
    await newRequest.field("Check-in").fill(stay.checkIn);
    await newRequest.field("Check-out").fill(stay.checkOut);
    await expect(newRequest.field("Length of stay (nights)")).toHaveValue(stay.nights);

    // 4. Set Adults, Children, Bedrooms, Bathrooms, Min price, and Max price. Check Wi-Fi. Type the standard comment.
    await newRequest.field("Adults").fill(stay.adults);
    await newRequest.field("Children").fill(stay.children);
    await newRequest.field("Bedrooms").fill(stay.bedrooms);
    await newRequest.field("Bathrooms").fill(stay.bathrooms);
    await newRequest.field("Min price").fill(stay.minPrice);
    await newRequest.field("Max price").fill(stay.maxPrice);
    await newRequest.wifi.check();
    await newRequest.comments.fill(stay.comments);
    await expect(page.getByText(`${stay.comments.length}/${stay.commentLimit}`)).toBeVisible();

    // 5. Activate Submit request.
    await newRequest.submit();
    await expect(page).toHaveURL((url) => /^\/requests\/[a-f0-9]{24}$/.test(url.pathname));
    await expect(requestDetail.heading).toBeVisible();
    await expect(page.getByRole("heading", { name: `${city}, ${stay.state}` })).toBeVisible();
    await expect(requestDetail.text("open", true)).toBeVisible();
    await expect(requestDetail.guest(guest)).toBeVisible();
    await expect(requestDetail.text(contactLine(email))).toBeVisible();
    await expect(requestDetail.text(stay.staySummary, true)).toBeVisible();
    await expect(requestDetail.text(stay.partySummary)).toBeVisible();
    await expect(requestDetail.text(stay.unitSummary)).toBeVisible();
    await expect(requestDetail.text(stay.detailBudget)).toBeVisible();
    await expect(requestDetail.text(stay.amenity, true)).toBeVisible();
    await expect(requestDetail.text("No", true)).toBeVisible();
    await expect(requestDetail.text("Not needed", true)).toBeVisible();
    await expect(requestDetail.text(stay.comments, true)).toBeVisible();
    await expect(requestDetail.cancelButton).toBeVisible();
    await expect(requestDetail.emptyOptions).toBeVisible();
    await expect(requestDetail.selectButton).toHaveCount(0);

    // 6. Activate Back to requests.
    await requestDetail.backLink.click();
    const row = requests.row(city);
    await expect(row).toContainText(stay.listStay);
    await expect(row).toContainText(stay.listNights);
    await expect(row).toContainText(stay.listBudget);
    await expect(row.getByText("open", { exact: true })).toBeVisible();
    await expect(row.getByRole("link", { name: "Open" })).toBeVisible();

    // 7. Reload, then activate Open on that row.
    await page.reload();
    await requests.row(city).getByRole("link", { name: "Open" }).click();
    await expect(requestDetail.heading).toBeVisible();
    await expect(page.getByRole("heading", { name: `${city}, ${stay.state}` })).toBeVisible();
    await expect(requestDetail.text("open", true)).toBeVisible();
    await expect(requestDetail.guest(guest)).toBeVisible();
    await expect(requestDetail.text(stay.staySummary, true)).toBeVisible();
    await expect(requestDetail.cancelButton).toBeVisible();
  });
});
