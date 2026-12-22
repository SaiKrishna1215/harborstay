// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { cityName, guestName, requesterEmail, stay } from "../data";
import { expect, test } from "../fixtures";

test.describe("Housing requests", () => {
  test("requester-cannot-open-another-requesters-request", async ({ app }) => {
    const { page, adminLogin, adminUsers, login, shell, newRequest, requestDetail, requests } = app;
    const emailA = requesterEmail();
    const emailB = requesterEmail();
    const city = cityName();
    const guest = guestName();

    // Create requester {tag}-a and requester {tag}-b through the admin UI.
    await adminLogin.ensureSignedIn();
    await adminUsers.createRequester(emailA, guest);
    await adminUsers.createRequester(emailB);

    // 1. Sign in as requester A and submit a standard request for City {tag}. Copy the request URL.
    await login.signInRequester(emailA);
    await shell.navLink("New request").click();
    await newRequest.fillContactAndStay({ guest, city, comments: stay.comments });
    await newRequest.submit();
    await expect(requestDetail.heading).toBeVisible();
    const requestUrl = page.url();

    // 2. Log out. Sign in as requester B. Open that request URL.
    await login.signInRequester(emailB);
    await page.goto(requestUrl);
    await expect(page.getByText("You do not have access to this request")).toBeVisible();
    await expect(page.getByText(guest, { exact: true })).toHaveCount(0);
    await expect(requestDetail.cancelButton).toHaveCount(0);

    // 3. Open My requests.
    await shell.navLink("My requests").click();
    await expect(requests.row(city)).toHaveCount(0);
  });
});
