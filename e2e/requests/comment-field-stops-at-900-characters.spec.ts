// spec: specs/regression.plan.md
// seed: e2e/seed.spec.ts
import { cityName, guestName, requesterEmail, stay } from "../data";
import { expect, test } from "../fixtures";

test.describe("Housing requests", () => {
  test("comment-field-stops-at-900-characters", async ({ app }) => {
    const { adminLogin, adminUsers, login, shell, newRequest, requestDetail } = app;
    const email = requesterEmail();
    const city = cityName();
    const guest = guestName();
    const savedComment = stay.commentUnit.repeat(stay.commentLimit);

    // Create requester {tag} through the admin UI, sign in, and open Housing needs.
    await adminLogin.ensureSignedIn();
    await adminUsers.createRequester(email, guest);
    await login.signInRequester(email);
    await shell.navLink("New request").click();

    // 1. Fill a valid standard request for City {tag}.
    await newRequest.fillContactAndStay({ guest, city, comments: stay.comments });

    // 2. Paste one character over the comment limit.
    await newRequest.comments.fill(`${savedComment}${stay.commentOverflow}`);
    await expect(newRequest.comments).toHaveValue(savedComment);
    await expect(requestDetail.text(`${stay.commentLimit}/${stay.commentLimit}`)).toBeVisible();

    // 3. Activate Submit request.
    await newRequest.submit();
    await expect(requestDetail.text(savedComment, true)).toBeVisible();
    await expect(requestDetail.text("open", true)).toBeVisible();
  });
});
