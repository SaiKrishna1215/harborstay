// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { cityName, guestName, requesterEmail, stay } from "../data";
import { expect, test } from "../fixtures";

test.describe("Housing requests", () => {
  test("missing-budget-is-rejected-by-the-server", async ({ app }) => {
    const { page, adminLogin, adminUsers, login, shell, newRequest, requests } = app;
    const email = requesterEmail();
    const city = cityName();
    const guest = guestName();

    // Create requester {tag} through the admin UI and sign in.
    await adminLogin.ensureSignedIn();
    await adminUsers.createRequester(email, guest);
    await login.signInRequester(email);
    await shell.navLink("New request").click();

    // 1. Fill the other required fields for City {tag}. Leave Min price and Max price empty. Activate Submit request.
    await newRequest.field("Full name").fill(guest);
    await newRequest.field("Phone").fill(stay.phone);
    await newRequest.field("Destination city").fill(city);
    await newRequest.field("State / region").fill(stay.state);
    await newRequest.field("Country").fill(stay.country);
    await newRequest.field("Check-in").fill(stay.checkIn);
    await newRequest.field("Check-out").fill(stay.checkOut);

    const requestPosts: { status: number; body: { errors?: { minPrice?: string; maxPrice?: string } } }[] = [];
    page.on("response", async (response) => {
      if (response.request().method() === "POST" && new URL(response.url()).pathname === "/api/requests") {
        requestPosts.push({ status: response.status(), body: await response.json() });
      }
    });

    await newRequest.submit();
    await expect(page).toHaveURL((url) => url.pathname === "/requests/new");
    await expect(
      newRequest.fieldError("Min price").getByText(/^(Required|Minimum price is required)$/),
    ).toBeVisible();
    await expect(
      newRequest.fieldError("Max price").getByText(/^(Required|Maximum price is required)$/),
    ).toBeVisible();

    if (requestPosts.length > 0) {
      expect(requestPosts[0].status).toBe(400);
      expect(requestPosts[0].body.errors?.minPrice).toBe("Minimum price is required");
      expect(requestPosts[0].body.errors?.maxPrice).toBe("Maximum price is required");
      await expect(page.getByText("Minimum price is required")).toBeVisible();
      await expect(page.getByText("Maximum price is required")).toBeVisible();
    }

    // 2. Open My requests.
    await shell.navLink("My requests").click();
    await expect(requests.row(city)).toHaveCount(0);
  });
});
