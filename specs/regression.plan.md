# HarborStay Regression Test Plan

## Product defects to fix before generation

KNOWLEDGE.md is the source of truth. The live Docker app at `http://localhost:8081` currently disagrees with that document in the places below. Generation and healing must assert the required behavior, not freeze these bugs as expected outcomes.

1. **Withdraw then resubmit shows the old withdrawn option.** After a supplier withdraws and submits again, **My options** correctly lists the new property as `submitted`. **Request details** still shows **Your option** as the withdrawn property and still offers **Add an option**. `GET /api/requests/:id` returns the withdrawn `myOption` instead of the active `submitted` or `selected` option. Required: show the new submitted option and hide **Add an option**.
2. **Required-field errors are missing on several controls.** Blank **Housing needs** submit does not mark Min price or Max price `Required`. A missing budget currently reaches the API; the page shows `Maximum price is required` and does not show `Minimum price is required`. Blank **Submit a housing option** does not show `Required` on City, State / region, Country, or Available from, even though those fields are required. Clearing Max pets or Spaces does not show `Required`. Required: every required-field error is visible on the field.
3. **One-night stay copy is plural.** Detail renders `Jun 1, 2026 – Jun 2, 2026 (1 nights)` and the request list renders `1 nights`. Required: `1 night`.
4. **Cancelled request with no options still invites suppliers.** After cancelling an open request that never received an option, the detail still shows `No options yet. Suppliers can respond while this request is open.` Required: that sentence must not appear once the request is cancelled.
5. **Signed-in requester or supplier can open `/admin/login`.** Admin login only redirects an already signed-in admin. A signed-in requester or supplier stays on **Admin sign in**. Required: send that user to their role home (`/requests` or `/opportunities`).

Closed-request API messages, short-password rejection on create and admin **Save**, supplier rejection on admin login, partial withdraw leaving `options_received`, and outsider `403` on a cancelled request already match KNOWLEDGE.md. Keep asserting those contracts.

## Application Overview

HarborStay is a corporate housing desk. An administrator creates requester and supplier accounts. A requester submits a housing need. Suppliers propose properties. The requester selects one option, or cancels while the request is still open. There is no public self-registration.

The regression suite protects that matching loop: sign-in split by role, account provisioning, request validation, supplier options, and the request/option status machine (`open`, `options received`, `selected`, `cancelled`, `submitted`, `declined`, `withdrawn`).

This plan was written against the Docker app at `http://localhost:8081` (Playwright `BASE_URL`, Chromium, started from `e2e/seed.spec.ts` with `--debug=cli`, then `playwright-cli`). Signed-out login, blank and malformed email with no `POST /api/auth/login`, admin provisioning, request and option validation, one-night copy, cancel empty-state copy, withdraw and resubmit, two-supplier withdraw, closed-request APIs, and signed-in `/admin/login` visits were exercised in the browser. Read `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `e2e/.env`. Do not hard-code that password.

The UI has no `data-testid` attributes. Interact with roles, labels, headings, and button text (`getByRole`, `getByLabel`).

## How to run these scenarios

- **Seed:** `e2e/seed.spec.ts`. It opens `/` and lands on the shared **Sign in** page. Every scenario starts there, signed out, in a fresh browser context.
- **App:** `BASE_URL`, default `http://localhost:8081`.
- **Admin:** `ADMIN_EMAIL` and `ADMIN_PASSWORD` from the environment. The seeded email is `admin@harborstay.local`. Never paste the password into a spec file.
- **Locale:** pin `en-US` for every scenario that asserts a formatted date or money amount. Dates in the UI are formatted in UTC (`formatDate`), so a `YYYY-MM-DD` value does not shift a day in local timezones behind UTC.
- **Database:** one shared MongoDB. Scenarios may run in parallel (`fullyParallel: true`). Use a new `{tag}` on every run (scenario name plus a timestamp). Do not reuse emails. Do not assert that a global list is empty or has exactly one row. Find the row created in that scenario.
- **Empty copy that is real but unsafe in parallel:** admin `No users yet.` and supplier `No open requests right now.` Those strings exist. Do not automate them against a shared database.
- **Dates:** Check-in `2026-06-01` and check-out `2026-06-08` is **7 nights**. In an en-US browser that stay renders as `Jun 1, 2026 – Jun 8, 2026 (7 nights)` (en dash). Check-in `2026-06-01` and check-out `2026-06-02` is **1 night** and must render as `Jun 1, 2026 – Jun 2, 2026 (1 night)`.
- **Passwords created by tests:** `HarborStay1` (8 or more characters). It is a fixture password, not the admin secret. A short password fixture is `short12` (7 characters).
- **Status text** is the raw status with underscores replaced by spaces (`options received`, not `Options received`).
- **URL assertions:** compare `pathname` exactly. `/login` and `/admin/login` are different pages. A matcher that only checks for the substring `/login` is not enough.

## Shared data

Use these values unless a scenario says otherwise. `{tag}` is unique per run.

| Field | Value |
|---|---|
| Requester email | `requester-{tag}@example.com` |
| Supplier email | `supplier-{tag}@example.com` |
| Second supplier email | `supplier-b-{tag}@example.com` |
| Account password | `HarborStay1` |
| Guest name | `Guest {tag}` |
| Phone | `512-555-0148` |
| Company | `Northwind` |
| Destination city | `City {tag}` |
| State / region | `TX` |
| Country | `USA` |
| Neighborhood | `Downtown` |
| Check-in / check-out | `2026-06-01` / `2026-06-08` |
| Units, adults, children | `1`, `2`, `1` |
| Bedrooms / bathrooms | `2` / `2` |
| Furnished | `Preferred` (default) |
| Min / max price | `3500` / `5000` |
| Rate type / currency | `Monthly` / `USD` (defaults) |
| Amenity | `Wi-Fi` |
| Housekeeping | `None` (default) |
| Pets / parking | `No` (defaults) |
| Comments | `Quiet building` |
| Property name | `Property {tag}` |
| Street / unit | `100 Congress Ave` / `12B` |
| Postal code | `78701` |
| Offered rate | `4200` |
| Included in the rate | `utilities` |
| Max occupancy | `4` |
| Supplier notes | `Walk to the office` |

**Create a user (admin):** On **People and accounts**, under **Create a user**, fill Email, Password, and Role, then activate **Create user**. Success text: `Account created. Share the email and password with the user so they can sign in.` The new row shows role `requester` or `supplier` and status `active`. The admin account itself is not in the table.

**Submit the standard request:** On **Housing needs**, fill the shared contact, stay, party, and budget fields, check **Wi-Fi**, leave pets and parking on **No**, then activate **Submit request**. The request detail opens with status `open`.

**Submit the standard option:** On **Submit a housing option**, fill property name, street, unit, and postal code. City, state, country, dates, rate type, currency, bedrooms, bathrooms, housekeeping, and Wi-Fi are prefilled from the request. Furnished becomes **Yes** when the request said **Preferred**. Set offered rate `4200`, included text `utilities`, max occupancy `4`, and supplier notes. Leave pets **Not allowed** and parking **Not available**. Activate **Submit option**. The supplier lands on **Options you submitted**, not back on the opportunity.

## Test Scenarios

### 1. Signed-out access

**Seed:** `e2e/seed.spec.ts`

#### 1.1. shared-login-shows-the-requester-and-supplier-entry

**File:** `e2e/auth/shared-login-shows-the-requester-and-supplier-entry.spec.ts`

**Assumptions:** Fresh browser. Seed has already opened the app.

**Success:** Shared login is the signed-out home and offers reset plus admin login.

**Failure:** Heading, copy, or links are missing, or the URL is not `/login`.

**Steps:**
  1. Read the page the seed opened.
    - expect: URL pathname is exactly `/login`
    - expect: heading `Sign in`
    - expect: text `Requesters and suppliers use this page.`
    - expect: Email and Password fields are required
    - expect: button `Sign in`
    - expect: link `Reset password` points at `/reset-password`
    - expect: link `Use the admin login` points at `/admin/login`
    - expect: document title is `HarborStay — Corporate Housing`

#### 1.2. admin-login-shows-the-administrator-entry

**File:** `e2e/auth/admin-login-shows-the-administrator-entry.spec.ts`

**Assumptions:** Fresh signed-out session on **Sign in**.

**Success:** Admin login is a separate page with its own submit button.

**Failure:** The shared **Sign in** heading is still showing, or the admin submit button is missing.

**Steps:**
  1. Activate **Use the admin login**.
    - expect: URL pathname is exactly `/admin/login`
    - expect: heading `Admin sign in`
    - expect: text `Create requester and supplier accounts with an email and password.`
    - expect: Email and Password fields are required
    - expect: button `Sign in as admin`
    - expect: link `Reset password`
    - expect: link `Use the shared login` points at `/login`

#### 1.3. login-pages-support-back-forward-and-reload

**File:** `e2e/auth/login-pages-support-back-forward-and-reload.spec.ts`

**Assumptions:** Fresh signed-out session on **Sign in**.

**Success:** History and reload keep the page that was open.

**Failure:** Back, forward, or reload lands on a different screen.

**Steps:**
  1. Activate **Use the admin login**.
    - expect: URL pathname is exactly `/admin/login`
    - expect: heading `Admin sign in`
  2. Go back.
    - expect: URL pathname is exactly `/login`
    - expect: heading `Sign in`
  3. Go forward.
    - expect: URL pathname is exactly `/admin/login`
    - expect: heading `Admin sign in`
  4. Reload.
    - expect: URL pathname is still exactly `/admin/login`
    - expect: heading `Admin sign in`
  5. Activate **Use the shared login**.
    - expect: URL pathname is exactly `/login`
    - expect: heading `Sign in`

#### 1.4. blank-or-malformed-email-never-reaches-the-api

**File:** `e2e/auth/blank-or-malformed-email-never-reaches-the-api.spec.ts`

**Assumptions:** Fresh signed-out session on **Sign in**. Browser constraint validation is enabled. Watch network requests for the whole scenario.

**Success:** The form does not submit. No `POST /api/auth/login` is sent. No credential error from the API is shown.

**Failure:** A login POST is recorded, `Invalid email or password` appears, or the URL changes.

**Steps:**
  1. Start watching requests. Activate **Sign in** with both fields empty.
    - expect: URL pathname stays exactly `/login`
    - expect: the Email field is invalid because a value is missing
    - expect: `Invalid email or password` is not shown
    - expect: no request with method `POST` and path `/api/auth/login` was sent
  2. Type `not-an-email` into Email and `whatever1` into Password. Activate **Sign in**.
    - expect: URL pathname stays exactly `/login`
    - expect: the Email field is invalid because the value is not an email address
    - expect: `Invalid email or password` is not shown
    - expect: still no `POST /api/auth/login`

#### 1.5. unknown-shared-login-shows-invalid-credentials

**File:** `e2e/auth/unknown-shared-login-shows-invalid-credentials.spec.ts`

**Assumptions:** Fresh signed-out session on **Sign in**. `nobody-{tag}@example.com` is not an account.

**Success:** The API rejects the pair and the user stays on shared login.

**Failure:** The app navigates into a signed-in screen, or the error text differs.

**Steps:**
  1. Type `nobody-{tag}@example.com` into Email and `not-the-password` into Password. Activate **Sign in**.
    - expect: URL pathname stays exactly `/login`
    - expect: text `Invalid email or password`
    - expect: heading `Sign in` remains
    - expect: the email field still shows the typed address

#### 1.6. unknown-admin-login-shows-invalid-credentials

**File:** `e2e/auth/unknown-admin-login-shows-invalid-credentials.spec.ts`

**Assumptions:** Fresh signed-out session on **Sign in**.

**Success:** A wrong admin password stays on the admin login with the same generic error.

**Failure:** The app reveals whether the admin email exists, or enters **People and accounts**.

**Steps:**
  1. Activate **Use the admin login**.
  2. Type the `ADMIN_EMAIL` value into Email and `not-the-password` into Password. Activate **Sign in as admin**.
    - expect: URL pathname stays exactly `/admin/login`
    - expect: text `Invalid email or password`
    - expect: heading `Admin sign in` remains

#### 1.7. signed-out-protected-routes-redirect-to-the-matching-login

**File:** `e2e/auth/signed-out-protected-routes-redirect-to-the-matching-login.spec.ts`

**Assumptions:** Fresh signed-out session. Visit each path in its own navigation from the address bar.

**Success:** Admin paths go to admin login. Every other protected path goes to shared login.

**Failure:** A protected screen renders, or an admin path lands on `/login`.

**Steps:**
  1. Open `/requests`.
    - expect: URL pathname is exactly `/login`
    - expect: heading `Sign in`
  2. Open `/requests/new`.
    - expect: URL pathname is exactly `/login`
    - expect: heading `Sign in`
  3. Open `/opportunities`.
    - expect: URL pathname is exactly `/login`
    - expect: heading `Sign in`
  4. Open `/options`.
    - expect: URL pathname is exactly `/login`
  5. Open `/account/password`.
    - expect: URL pathname is exactly `/login`
  6. Open `/admin/users`.
    - expect: URL pathname is exactly `/admin/login`
    - expect: heading `Admin sign in`

#### 1.8. unknown-url-ends-on-shared-login

**File:** `e2e/auth/unknown-url-ends-on-shared-login.spec.ts`

**Assumptions:** Fresh signed-out session.

**Success:** An unknown path falls through to `/` and then to shared login.

**Failure:** A blank page or a protected screen remains.

**Steps:**
  1. Open `/does-not-exist`.
    - expect: URL pathname is exactly `/login`
    - expect: heading `Sign in`
  2. Open `/`.
    - expect: URL pathname is exactly `/login`
    - expect: heading `Sign in`

### 2. Signed-out password reset

**Seed:** `e2e/seed.spec.ts`

#### 2.1. reset-password-form-is-available-from-both-logins

**File:** `e2e/passwords/reset-password-form-is-available-from-both-logins.spec.ts`

**Assumptions:** Fresh signed-out session on **Sign in**.

**Success:** Both login pages open the same reset form, and the form can return to sign-in.

**Failure:** A reset link is missing, or the form is missing a field.

**Steps:**
  1. Activate **Reset password**.
    - expect: URL pathname is exactly `/reset-password`
    - expect: heading `Reset password`
    - expect: text `Enter your email, current password, and a new password.`
    - expect: fields Email, Current password, New password, and Confirm new password
    - expect: hint `At least 8 characters.` on the new password
    - expect: button `Reset password`
    - expect: link `sign in` points at `/login`
  2. Activate **sign in**, then **Use the admin login**, then **Reset password**.
    - expect: URL pathname is exactly `/reset-password`
    - expect: heading `Reset password`

#### 2.2. mismatched-passwords-are-rejected-on-the-client

**File:** `e2e/passwords/mismatched-passwords-are-rejected-on-the-client.spec.ts`

**Assumptions:** Fresh signed-out session. Open `/reset-password`.

**Success:** The mismatch is caught before any account is changed.

**Failure:** The page navigates away, or a different error is shown.

**Steps:**
  1. Type `nobody-{tag}@example.com` into Email, `current-pass` into Current password, `longenough1` into New password, and `longenough2` into Confirm new password. Activate **Reset password**.
    - expect: URL pathname stays exactly `/reset-password`
    - expect: text `Passwords do not match`
    - expect: heading `Reset password` remains

#### 2.3. unknown-account-reset-shows-invalid-credentials

**File:** `e2e/passwords/unknown-account-reset-shows-invalid-credentials.spec.ts`

**Assumptions:** Fresh signed-out session. Open `/reset-password`. `nobody-{tag}@example.com` is not an account.

**Success:** A matching new password for an unknown user is rejected without revealing that the account is missing.

**Failure:** The app says the account does not exist, or it navigates to a login page with the success notice.

**Steps:**
  1. Type `nobody-{tag}@example.com` into Email, `current-pass` into Current password, and `longenough1` into both New password and Confirm new password. Activate **Reset password**.
    - expect: URL pathname stays exactly `/reset-password`
    - expect: text `Invalid email or password`

### 3. Admin account provisioning

**Seed:** `e2e/seed.spec.ts`

#### 3.1. admin-signs-in-to-people-and-accounts

**File:** `e2e/accounts/admin-signs-in-to-people-and-accounts.spec.ts`

**Assumptions:** Fresh signed-out session. Admin credentials are in the environment.

**Success:** Admin login opens the accounts desk and the signed-in chrome.

**Failure:** The admin stays on the login page, or a requester/supplier nav is shown.

**Steps:**
  1. Activate **Use the admin login**.
  2. Type `ADMIN_EMAIL` into Email and `ADMIN_PASSWORD` into Password. Activate **Sign in as admin**.
    - expect: URL pathname is exactly `/admin/users`
    - expect: heading `People and accounts`
    - expect: heading `Create a user`
    - expect: fields Email, Name (optional), Password, and Role
    - expect: Password hint `At least 8 characters.`
    - expect: Role options `Requester` and `Supplier`, with Requester selected
    - expect: button `Create user`
    - expect: heading `Accounts`
    - expect: nav links `Users` and `Reset password`
    - expect: button `Log out`
    - expect: the top bar shows `HarborStay` and `Corporate housing desk`
    - expect: the user chip shows the admin name or email
    - expect: the accounts table does not contain a row for the admin email

#### 3.2. admin-creates-an-active-requester-and-supplier

**File:** `e2e/accounts/admin-creates-an-active-requester-and-supplier.spec.ts`

**Assumptions:** Signed in as admin on **People and accounts** (sign in with the environment credentials first). `{tag}` is unique.

**Success:** Both accounts appear as active and the create form is cleared.

**Failure:** A row is missing, the status is not `active`, or the success banner is absent.

**Steps:**
  1. Sign in as admin if the seed is still on **Sign in**.
  2. Under **Create a user**, type `requester-{tag}@example.com` into Email, `Guest {tag}` into Name, and `HarborStay1` into Password. Leave Role on **Requester**. Activate **Create user**.
    - expect: text `Account created. Share the email and password with the user so they can sign in.`
    - expect: Email, Name, and Password are empty
    - expect: a row for `requester-{tag}@example.com` shows name `Guest {tag}`, role `requester`, and status `active`
  3. Create `supplier-{tag}@example.com` with name `Supplier {tag}`, password `HarborStay1`, and Role **Supplier**.
    - expect: a row for `supplier-{tag}@example.com` shows role `supplier` and status `active`
    - expect: the requester row is still present

#### 3.3. duplicate-email-is-rejected

**File:** `e2e/accounts/duplicate-email-is-rejected.spec.ts`

**Assumptions:** Signed in as admin. `{tag}` is unique. Create the requester once before the duplicate attempt.

**Success:** The second create fails and the table still has one row for that email.

**Failure:** A second row appears, or the error text differs.

**Steps:**
  1. Sign in as admin and create `requester-{tag}@example.com` / `HarborStay1` / Requester.
    - expect: the success banner for the first create
  2. Submit the same email again with password `HarborStay1` and Role Requester.
    - expect: text `An account with this email already exists`
    - expect: exactly one accounts row for `requester-{tag}@example.com`

#### 3.4. password-shorter-than-eight-characters-is-rejected

**File:** `e2e/accounts/password-shorter-than-eight-characters-is-rejected.spec.ts`

**Assumptions:** Signed in as admin. `{tag}` is unique.

**Success:** A 7-character password does not create an account in the UI or on the API.

**Failure:** The success banner appears, the email shows up in Accounts, or the API accepts the short password.

**Steps:**
  1. Sign in as admin.
  2. Type `short-{tag}@example.com` into Email and `short12` into Password. Leave Role on Requester. Activate **Create user**.
    - expect: the Password field fails its 8-character minimum
    - expect: `Account created. Share the email and password with the user so they can sign in.` is not shown
    - expect: no accounts row for `short-{tag}@example.com`
  3. From the signed-in admin session, `POST /api/admin/users` with email `short-api-{tag}@example.com`, password `short12`, and role `requester`.
    - expect: response status `400`
    - expect: response error `Password must be at least 8 characters`
    - expect: no accounts row for `short-api-{tag}@example.com` after reload

#### 3.5. admin-replaces-a-user-password

**File:** `e2e/accounts/admin-replaces-a-user-password.spec.ts`

**Assumptions:** Signed in as admin. `{tag}` is unique.

**Success:** The user can sign in only with the replacement password.

**Failure:** The old password still works, or the success banner is missing.

**Steps:**
  1. Sign in as admin and create `requester-{tag}@example.com` / `HarborStay1` / Requester.
  2. In that row’s **Set password** field (placeholder `New password`), type `HarborStay2`. Activate that row’s **Save**.
    - expect: text `Password updated. The user can sign in with the new password.`
    - expect: the row’s new-password field is empty
  3. Activate **Log out**.
    - expect: URL pathname is exactly `/admin/login`
    - expect: heading `Admin sign in`
  4. Open `/login`. Sign in as `requester-{tag}@example.com` with `HarborStay1`.
    - expect: text `Invalid email or password`
    - expect: URL pathname stays exactly `/login`
  5. Sign in as `requester-{tag}@example.com` with `HarborStay2`.
    - expect: URL pathname is exactly `/requests`
    - expect: heading `Your housing requests`

#### 3.6. admin-logout-returns-to-admin-login

**File:** `e2e/accounts/admin-logout-returns-to-admin-login.spec.ts`

**Assumptions:** Fresh signed-out session.

**Success:** Logging out clears the admin session and a protected revisit asks for admin login again.

**Failure:** Logout lands on `/login`, or `/admin/users` still renders.

**Steps:**
  1. Sign in as admin from **Use the admin login**.
    - expect: heading `People and accounts`
  2. Activate **Log out**.
    - expect: URL pathname is exactly `/admin/login`
    - expect: heading `Admin sign in`
  3. Open `/admin/users`.
    - expect: URL pathname is exactly `/admin/login`
    - expect: heading `Admin sign in`
  4. Reload.
    - expect: heading `Admin sign in`

#### 3.7. admin-save-rejects-a-short-password

**File:** `e2e/accounts/admin-save-rejects-a-short-password.spec.ts`

**Assumptions:** Signed in as admin. `{tag}` is unique. Create `requester-{tag}@example.com` with `HarborStay1` first.

**Success:** Admin **Save** rejects a password shorter than 8 characters in the UI and on the API. The original password still signs the user in.

**Failure:** The success banner appears, or `HarborStay1` stops working.

**Steps:**
  1. Sign in as admin and create `requester-{tag}@example.com` / `HarborStay1` / Requester.
  2. In that row’s **New password** field, type `short12`. Activate that row’s **Save**.
    - expect: text `Password must be at least 8 characters`
    - expect: `Password updated. The user can sign in with the new password.` is not shown
  3. `PATCH /api/admin/users/{id}/password` for that user with `{ "password": "short12" }` from the admin session.
    - expect: response status `400`
    - expect: response error `Password must be at least 8 characters`
  4. Log out. Open `/login` and sign in as `requester-{tag}@example.com` with `HarborStay1`.
    - expect: URL pathname is exactly `/requests`
    - expect: heading `Your housing requests`

### 4. Role-specific sign-in and guards

**Seed:** `e2e/seed.spec.ts`

#### 4.1. requester-lands-on-my-requests

**File:** `e2e/access/requester-lands-on-my-requests.spec.ts`

**Assumptions:** Admin has created `requester-{tag}@example.com` / `HarborStay1`. Then log the admin out so the scenario signs in from a signed-out page.

**Success:** Shared login sends the requester to their request list.

**Failure:** The user lands on opportunities, admin users, or stays on the login page.

**Steps:**
  1. As admin, create the requester, then log out.
  2. On **Sign in**, enter the requester email and `HarborStay1`. Activate **Sign in**.
    - expect: URL pathname is exactly `/requests`
    - expect: heading `Your housing requests`
    - expect: link `New request`
    - expect: nav links `My requests`, `New request`, and `Reset password`
    - expect: button `Log out`
    - expect: the user chip shows `Guest {tag}` when that name was set, otherwise the email
    - expect: text `No requests yet. Start with the housing needs form.`

#### 4.2. supplier-lands-on-open-opportunities

**File:** `e2e/access/supplier-lands-on-open-opportunities.spec.ts`

**Assumptions:** Admin has created `supplier-{tag}@example.com` / `HarborStay1`, then logged out.

**Success:** Shared login sends the supplier to opportunities.

**Failure:** The supplier sees the requester request list.

**Steps:**
  1. As admin, create the supplier, then log out.
  2. On **Sign in**, enter the supplier email and `HarborStay1`. Activate **Sign in**.
    - expect: URL pathname is exactly `/opportunities`
    - expect: heading `Open opportunities`
    - expect: nav links `Opportunities`, `My options`, and `Reset password`
    - expect: do not require the list to be empty; other runs may have open requests
  3. Activate **My options**.
    - expect: URL pathname is exactly `/options`
    - expect: heading `Options you submitted`
    - expect: text `You have not submitted any options yet.`

#### 4.3. admin-cannot-use-the-shared-login

**File:** `e2e/access/admin-cannot-use-the-shared-login.spec.ts`

**Assumptions:** Fresh signed-out session. Use the real admin password from the environment.

**Success:** The admin is told to use the admin login and no admin session is created.

**Failure:** The admin reaches **People and accounts**, or the error is the generic invalid-credentials message.

**Steps:**
  1. On **Sign in**, enter `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Activate **Sign in**.
    - expect: URL pathname stays exactly `/login`
    - expect: text `Administrators must sign in at the admin login page`
    - expect: heading `Sign in` remains
  2. Open `/admin/users`.
    - expect: URL pathname is exactly `/admin/login`

#### 4.4. requester-cannot-use-the-admin-login

**File:** `e2e/access/requester-cannot-use-the-admin-login.spec.ts`

**Assumptions:** `requester-{tag}@example.com` / `HarborStay1` exists. Browser is signed out.

**Success:** The requester is rejected on the admin form and is not signed in.

**Failure:** The requester reaches **People and accounts** or **Your housing requests**.

**Steps:**
  1. As admin, create the requester, then log out.
  2. On **Admin sign in**, enter the requester email and `HarborStay1`. Activate **Sign in as admin**.
    - expect: URL pathname stays exactly `/admin/login`
    - expect: text `Admin login is required for this account type`
  3. Open `/requests`.
    - expect: URL pathname is exactly `/login`

#### 4.5. signed-in-user-is-sent-home-from-the-wrong-area

**File:** `e2e/access/signed-in-user-is-sent-home-from-the-wrong-area.spec.ts`

**Assumptions:** Requester, supplier, and admin accounts can all sign in. Use a fresh context for each role.

**Success:** Each role is bounced to its own home. A signed-in visit to either login page also goes home.

**Failure:** A role renders another role’s screen, or a signed-in requester or supplier remains on **Admin sign in**.

**Steps:**
  1. Sign in as the requester on `/login`. Open `/admin/users`.
    - expect: URL pathname is exactly `/requests`
    - expect: heading `Your housing requests`
  2. Still as the requester, open `/opportunities`, `/login`, and `/admin/login`.
    - expect: all three end on pathname exactly `/requests`
    - expect: heading `Your housing requests`
  3. Log out. Sign in as the supplier. Open `/requests` and `/admin/users`.
    - expect: both end on pathname exactly `/opportunities`
    - expect: heading `Open opportunities`
  4. Still as the supplier, open `/login` and `/admin/login`.
    - expect: both end on pathname exactly `/opportunities`
    - expect: heading `Open opportunities`
  5. Log out. Sign in as admin. Open `/requests` and `/opportunities`.
    - expect: both end on pathname exactly `/admin/users`
    - expect: heading `People and accounts`
  6. Still as admin, open `/admin/login` and `/login`.
    - expect: both end on pathname exactly `/admin/users`

#### 4.6. supplier-cannot-use-the-admin-login

**File:** `e2e/access/supplier-cannot-use-the-admin-login.spec.ts`

**Assumptions:** `supplier-{tag}@example.com` / `HarborStay1` exists. Browser is signed out.

**Success:** The supplier is rejected on the admin form and is not signed in.

**Failure:** The supplier reaches **People and accounts** or **Open opportunities**.

**Steps:**
  1. As admin, create the supplier, then log out.
  2. On **Admin sign in**, enter the supplier email and `HarborStay1`. Activate **Sign in as admin**.
    - expect: URL pathname stays exactly `/admin/login`
    - expect: text `Admin login is required for this account type`
    - expect: heading `Admin sign in` remains
  3. Open `/opportunities`.
    - expect: URL pathname is exactly `/login`
    - expect: heading `Sign in`

### 5. Housing requests

**Seed:** `e2e/seed.spec.ts`

#### 5.1. requester-submits-a-seven-night-stay

**File:** `e2e/requests/requester-submits-a-seven-night-stay.spec.ts`

**Assumptions:** Requester `{tag}` exists, is signed in, and has no requests yet. Locale is pinned to `en-US`.

**Success:** A valid request is stored as `open`, the list shows 7 nights, and a reload keeps it.

**Failure:** The form stays put, the night count is 8, the dates shift a day, or the status is not `open`.

**Steps:**
  1. Activate **New request**.
    - expect: URL pathname is exactly `/requests/new`
    - expect: heading `Housing needs`
    - expect: sections Contact, Stay, Unit, Budget, Amenities and housekeeping, Pets, Parking, and Other
    - expect: Email is prefilled with the requester email
    - expect: Full name is prefilled when the account has a name
    - expect: Units needed `1`, Adults `1`, Children `0`, Bedrooms `1`, Bathrooms `1`
    - expect: Furnished `Preferred`, Rate type `Monthly`, Currency `USD`, Housekeeping `None`
    - expect: Bringing pets `No` and Parking needed `No`
    - expect: Count, Type, Breed, Weight, Spaces, and parking Type are not visible
    - expect: button `Submit request`
  2. Set Full name to `Guest {tag}`, Phone to `512-555-0148`, Company to `Northwind`, Destination city to `City {tag}`, State / region to `TX`, Country to `USA`, and Preferred neighborhood to `Downtown`.
  3. Set Check-in to `2026-06-01` and Check-out to `2026-06-08`.
    - expect: Length of stay (nights) shows `7`
  4. Set Adults to `2`, Children to `1`, Bedrooms to `2`, Bathrooms to `2`, Min price to `3500`, and Max price to `5000`. Check **Wi-Fi**. Type `Quiet building` into Comments.
    - expect: the comment counter shows `14/900`
  5. Activate **Submit request**.
    - expect: URL matches `/requests/` plus an id
    - expect: heading `Review housing options`
    - expect: heading `City {tag}, TX`
    - expect: status `open`
    - expect: guest `Guest {tag}` and contact containing the requester email and `512-555-0148`
    - expect: stay line is exactly `Jun 1, 2026 – Jun 8, 2026 (7 nights)`
    - expect: party `2 adults, 1 child, 1 unit`
    - expect: unit `2 bd / 2 ba · furnished preferred`
    - expect: budget `USD 3,500 – USD 5,000 monthly`
    - expect: amenities `Wi-Fi`
    - expect: pets `No` and parking `Not needed`
    - expect: comments `Quiet building`
    - expect: button `Cancel request`
    - expect: text `No options yet. Suppliers can respond while this request is open.`
    - expect: `Select this option` is not shown
  6. Activate **Back to requests**.
    - expect: a row for `City {tag}` shows stay `Jun 1, 2026 – Jun 8, 2026`, list nights `7 nights`, budget `USD 3500–5000 / monthly`, status `open`, and link `Open`
  7. Reload, then activate **Open** on that row.
    - expect: the same detail, still `open`, still with **Cancel request**
    - expect: stay line is still exactly `Jun 1, 2026 – Jun 8, 2026 (7 nights)`

#### 5.2. blank-housing-form-shows-required-errors

**File:** `e2e/requests/blank-housing-form-shows-required-errors.spec.ts`

**Assumptions:** A new requester `{tag}` with a blank name is signed in. Clear any prefilled email before submit so the required checks run.

**Success:** Submit stays on the form and marks the empty required fields, including Min price and Max price. No request row is created.

**Failure:** A request detail opens, or a required error is missing.

**Steps:**
  1. Open **New request**. Clear Full name and Email if they are prefilled. Leave Min price and Max price empty.
  2. Activate **Submit request**.
    - expect: URL pathname stays exactly `/requests/new`
    - expect: `Required` on Full name, Email, Phone, Destination city, State / region, Country, Check-in, Check-out, Min price, and Max price
  3. Open **My requests**.
    - expect: text `No requests yet. Start with the housing needs form.`

#### 5.3. check-out-on-or-before-check-in-is-rejected

**File:** `e2e/requests/check-out-on-or-before-check-in-is-rejected.spec.ts`

**Assumptions:** Requester `{tag}` is signed in on **Housing needs**. Locale is pinned to `en-US`.

**Success:** Same-day and inverted dates are rejected on the client. A one-night stay is accepted and uses singular copy.

**Failure:** An inverted stay is stored, a one-night stay shows a night count other than 1, or the stay line says `1 nights`.

**Steps:**
  1. Fill Full name `Guest {tag}`, Phone `512-555-0148`, Destination city `City {tag}`, State / region `TX`, Country `USA`, Min price `3500`, and Max price `5000`.
  2. Set Check-in and Check-out both to `2026-06-01`. Activate **Submit request**.
    - expect: URL pathname stays exactly `/requests/new`
    - expect: text `Check-out must be after check-in`
  3. Set Check-out to `2026-05-31`. Activate **Submit request**.
    - expect: text `Check-out must be after check-in`
    - expect: URL pathname stays exactly `/requests/new`
  4. Set Check-in to `2026-06-01` and Check-out to `2026-06-02`.
    - expect: Length of stay (nights) shows `1`
  5. Activate **Submit request**.
    - expect: heading `Review housing options`
    - expect: stay line is exactly `Jun 1, 2026 – Jun 2, 2026 (1 night)`
    - expect: the page does not contain `1 nights`
  6. Activate **Back to requests**.
    - expect: the `City {tag}` row shows `Jun 1, 2026 – Jun 2, 2026` and `1 night`
    - expect: that row does not contain `1 nights`

#### 5.4. max-price-below-min-price-is-rejected

**File:** `e2e/requests/max-price-below-min-price-is-rejected.spec.ts`

**Assumptions:** Requester `{tag}` is signed in on **Housing needs**. Locale is pinned to `en-US`.

**Success:** Max below min is blocked. Max equal to min is allowed.

**Failure:** The inverted budget is saved, or the equal budget is rejected.

**Steps:**
  1. Fill a valid contact and stay for `City {tag}` with check-in `2026-06-01` and check-out `2026-06-08`. Set Min price to `5000` and Max price to `3500`. Activate **Submit request**.
    - expect: URL pathname stays exactly `/requests/new`
    - expect: text `Max must be greater than or equal to min`
  2. Set Max price to `5000`. Activate **Submit request**.
    - expect: heading `Review housing options`
    - expect: budget `USD 5,000 – USD 5,000 monthly`
    - expect: status `open`

#### 5.5. missing-budget-is-rejected-by-the-server

**File:** `e2e/requests/missing-budget-is-rejected-by-the-server.spec.ts`

**Assumptions:** Requester `{tag}` is signed in. Other required contact and stay fields are filled. Min price and Max price are empty.

**Success:** Submit stays on the form. Min price shows a visible required error (`Required` or `Minimum price is required`). Max price shows a visible required error (`Required` or `Maximum price is required`). If the client lets the submit reach the API, the 400 body includes both `Minimum price is required` and `Maximum price is required`, and both strings are rendered on the page. No request row is created.

**Failure:** A request is created, or Min price has no visible error.

**Steps:**
  1. Fill Full name, Phone, Destination city `City {tag}`, State / region, Country, Check-in `2026-06-01`, and Check-out `2026-06-08`. Leave Min price and Max price empty. Activate **Submit request**.
    - expect: URL pathname stays exactly `/requests/new`
    - expect: Min price shows `Required` or `Minimum price is required`
    - expect: Max price shows `Required` or `Maximum price is required`
    - expect: `Minimum price is required` is visible on the page when the 400 response includes that field error
    - expect: if a `POST /api/requests` is sent, status is `400`, `errors.minPrice` is `Minimum price is required`, and `errors.maxPrice` is `Maximum price is required`
  2. Open **My requests**.
    - expect: no row for `City {tag}`

#### 5.6. pet-and-parking-details-appear-only-when-needed

**File:** `e2e/requests/pet-and-parking-details-appear-only-when-needed.spec.ts`

**Assumptions:** Requester `{tag}` is signed in on **Housing needs**.

**Success:** Detail fields are hidden until Yes, required after Yes, and stored on the summary.

**Failure:** Pet or parking details show while the answer is No, or a Yes submit succeeds with blanks.

**Steps:**
  1. Confirm Bringing pets and Parking needed are **No**.
    - expect: Count, Type, Breed, Weight, Spaces, and parking Type are absent
  2. Set Bringing pets to **Yes** and Parking needed to **Yes**.
    - expect: Count, Type, Breed, and Weight are visible
    - expect: Spaces and Type are visible
  3. Fill the rest of a valid standard request for `City {tag}`. Leave Type, Breed, and Weight empty. Count defaults to `1`, Spaces defaults to `1`, and parking Type defaults to **Either**. Activate **Submit request**.
    - expect: URL pathname stays exactly `/requests/new`
    - expect: `Required` on Type, Breed, and Weight
  4. Set Type `dog`, Breed `terrier`, Weight `20 lb`, and parking Type **Covered**. Activate **Submit request**.
    - expect: heading `Review housing options`
    - expect: pets `1 dog, terrier, 20 lb`
    - expect: parking `1 space(s), covered`

#### 5.7. comment-field-stops-at-900-characters

**File:** `e2e/requests/comment-field-stops-at-900-characters.spec.ts`

**Assumptions:** Requester `{tag}` is signed in on **Housing needs**.

**Success:** The textarea refuses a 901st character and a 900-character comment is saved.

**Failure:** The counter exceeds `900/900`, or the comment is truncated in the summary.

**Steps:**
  1. Fill a valid standard request for `City {tag}`.
  2. Paste 901 characters into Comments.
    - expect: the field contains 900 characters
    - expect: the counter shows `900/900`
  3. Activate **Submit request**.
    - expect: the comments line shows those 900 characters
    - expect: status `open`

#### 5.8. requester-cannot-open-another-requesters-request

**File:** `e2e/requests/requester-cannot-open-another-requesters-request.spec.ts`

**Assumptions:** Two requesters, `{tag}-a` and `{tag}-b`. Requester A has one open request.

**Success:** Requester B sees the access error and does not see requester A’s summary.

**Failure:** Requester B sees the guest name, cancel button, or option list.

**Steps:**
  1. Sign in as requester A and submit a standard request for `City {tag}`. Copy the request URL.
  2. Log out. Sign in as requester B. Open that request URL.
    - expect: text `You do not have access to this request`
    - expect: `Guest {tag}` is not shown
    - expect: **Cancel request** is not shown
  3. Open **My requests**.
    - expect: no row for `City {tag}`

### 6. Supplier options

**Seed:** `e2e/seed.spec.ts`

#### 6.1. supplier-submits-an-option-for-an-open-request

**File:** `e2e/options/supplier-submits-an-option-for-an-open-request.spec.ts`

**Assumptions:** Requester `{tag}` has submitted the standard request. Supplier `{tag}` is a different account. Identify the row by `City {tag}`. Locale is pinned to `en-US`.

**Success:** The option is `submitted`, the request becomes `options received`, and the supplier list shows the offer after reload.

**Failure:** The supplier stays on the form, the request stays `open`, or **Add an option** is still available.

**Steps:**
  1. As the requester, submit the standard request for `City {tag}` and log out.
  2. Sign in as the supplier. On **Open opportunities**, find the row for `City {tag}`.
    - expect: that row shows status `open`, need `2 bd · 3 guests`, and budget `USD 5000 monthly`
    - expect: link `View`
  3. Activate **View** on that row.
    - expect: heading `Request details`
    - expect: heading `City {tag}, TX`
    - expect: guest and contact details from the request are visible
    - expect: stay line is exactly `Jun 1, 2026 – Jun 8, 2026 (7 nights)`
    - expect: link `Add an option`
  4. Activate **Add an option**.
    - expect: heading `Submit a housing option`
    - expect: the request summary is still visible
    - expect: City `City {tag}`, State / region `TX`, Country `USA`
    - expect: Available from `2026-06-01` and Available to `2026-06-08`
    - expect: Rate type `Monthly`, Currency `USD`, Bedrooms `2`, Bathrooms `2`
    - expect: Furnished is `Yes`
    - expect: **Wi-Fi** is checked
    - expect: Housekeeping offered is `None`
    - expect: button `Submit option`
  5. Type `Property {tag}` into Property name, `100 Congress Ave` into Street address, `12B` into Unit / apartment, and `78701` into Postal code. Set Offered rate to `4200`, Included in the rate to `utilities`, and Max occupancy to `4`. Type `Walk to the office` into Supplier notes.
  6. Activate **Submit option**.
    - expect: URL pathname is exactly `/options`
    - expect: heading `Options you submitted`
    - expect: a row for `Property {tag}` in `City {tag}, TX`
    - expect: the request cell shows `City {tag}` and `Jun 1, 2026 – Jun 8, 2026`
    - expect: rate `USD 4,200 monthly`
    - expect: status `submitted`
    - expect: links/buttons `View request` and `Withdraw`
  7. Reload.
    - expect: the same row is still `submitted`
  8. Activate **View request**.
    - expect: heading `Your option` is shown, and that section contains `Property {tag}` and status `submitted`
    - expect: **Add an option** is not shown
  9. Log out. Sign in as the requester and open the `City {tag}` request.
    - expect: request status `options received`
    - expect: heading `Property {tag}`
    - expect: address `100 Congress Ave, 12B, City {tag}, TX 78701`
    - expect: option status `submitted`
    - expect: rate `USD 4,200 monthly`
    - expect: button `Select this option`
    - expect: button `Cancel request` is still shown

#### 6.2. blank-option-form-shows-required-errors

**File:** `e2e/options/blank-option-form-shows-required-errors.spec.ts`

**Assumptions:** An open request for `City {tag}` exists. Supplier `{tag}` is on **Submit a housing option** for it. Clear prefilled city, state, country, and dates before submit.

**Success:** Required property fields block submit and each empty required field shows `Required`. No option row is created.

**Failure:** **Options you submitted** opens, or City, State / region, Country, or Available from has no visible `Required` error.

**Steps:**
  1. Clear Property name, Street address, City, State / region, Postal code, Country, Available from, Available to, and Offered rate.
  2. Activate **Submit option**.
    - expect: the URL still ends with `/options/new`
    - expect: `Required` on Property name, Street address, City, State / region, Postal code, Country, Available from, Available to, and Offered rate
  3. Open **My options**.
    - expect: no row for this request

#### 6.3. available-to-must-be-after-available-from

**File:** `e2e/options/available-to-must-be-after-available-from.spec.ts`

**Assumptions:** Supplier `{tag}` is on the new-option form for the open `City {tag}` request.

**Success:** An end date on or before the start date is rejected. A later end date submits.

**Failure:** The inverted window is stored.

**Steps:**
  1. Fill property name `Property {tag}`, street `100 Congress Ave`, and postal code `78701`. Set Offered rate to `4200` and Max occupancy to `4`.
  2. Set Available from and Available to both to `2026-06-01`. Activate **Submit option**.
    - expect: text `Must be after available from`
    - expect: the URL still ends with `/options/new`
  3. Set Available to to `2026-06-08`. Activate **Submit option**.
    - expect: URL pathname is exactly `/options`
    - expect: status `submitted` on `Property {tag}`

#### 6.4. supplier-cannot-submit-a-second-active-option

**File:** `e2e/options/supplier-cannot-submit-a-second-active-option.spec.ts`

**Assumptions:** Supplier `{tag}` already has a `submitted` option on the `City {tag}` request.

**Success:** The opportunity no longer offers **Add an option**. A direct visit to the new-option URL does not create a second active offer.

**Failure:** A second `submitted` row appears for the same request.

**Steps:**
  1. As the supplier, open the `City {tag}` opportunity from **Open opportunities**.
    - expect: **Your option** shows the existing property and status `submitted`
    - expect: **Add an option** is absent
  2. Open `/opportunities/{requestId}/options/new` for that request.
    - expect: text `You have already submitted an option for this request` if the form is reachable and submitted again with a second property name
    - expect: **My options** still shows one `submitted` row for this request
  3. On **Open opportunities**, the `City {tag}` row now shows status `options received`.

#### 6.5. pet-and-parking-option-details-appear-only-when-offered

**File:** `e2e/options/pet-and-parking-option-details-appear-only-when-offered.spec.ts`

**Assumptions:** Supplier `{tag}` is on a new-option form for an open request.

**Success:** Pet and parking detail fields toggle with the policy, empty Max pets and Spaces show `Required`, and the requester card shows the offered terms.

**Failure:** Detail fields show while the policy is off, empty Max pets or Spaces have no visible error, or the card says pets are not allowed after a pets-allowed submit.

**Steps:**
  1. Confirm Pet policy is **Not allowed** and Parking is **Not available**.
    - expect: Max pets, Size / breed limits, Pet fee, Spaces, Type, and Fee are absent
  2. Set Pet policy to **Allowed** and Parking to **Available**.
    - expect: Max pets, Size / breed limits, and Pet fee are visible
    - expect: Spaces, Type (including Street), and Fee (`Included` / `Extra fee`) are visible
  3. Clear Max pets and Spaces, fill the rest of a valid option named `Property {tag}`, and activate **Submit option**.
    - expect: Max pets and Spaces are empty
    - expect: `Required` on Max pets
    - expect: `Required` on Spaces
    - expect: the URL still ends with `/options/new`
  4. Set Max pets `2`, Size / breed limits `under 40 lb`, Pet fee `50`, Spaces `1`, Type **Garage**, and Fee **Extra fee**. Activate **Submit option**.
  5. As the requester, open the request.
    - expect: the option card pets line is `Allowed, max 2`
    - expect: the parking line contains `1 garage, extra`

### 7. Selection, withdraw, and cancel

**Seed:** `e2e/seed.spec.ts`

#### 7.1. requester-selects-an-option-and-the-request-closes

**File:** `e2e/matching/requester-selects-an-option-and-the-request-closes.spec.ts`

**Assumptions:** Requester `{tag}` has an `options received` request for `City {tag}` with one `submitted` option, `Property {tag}`.

**Success:** Selection is terminal. Cancel and select controls disappear. The request leaves **Open opportunities**. The supplier sees `selected`. Closed-request APIs reject cancel and select.

**Failure:** Cancel remains, the option stays `submitted`, the city is still listed for suppliers, or the supplier can withdraw it.

**Steps:**
  1. As the requester, open the `City {tag}` request.
    - expect: status `options received`
    - expect: **Select this option** on `Property {tag}`
  2. Activate **Select this option**. There is no confirmation dialog.
    - expect: request status `selected`
    - expect: option status `selected`
    - expect: **Cancel request** is gone
    - expect: **Select this option** is gone
  3. Reload.
    - expect: both statuses are still `selected`
  4. From the requester session, `PATCH /api/requests/{id}/cancel`.
    - expect: status `400`
    - expect: error `This request can no longer be cancelled`
  5. From the same session, `POST /api/requests/{id}/select-option` with the chosen option id.
    - expect: status `400`
    - expect: error `An option cannot be selected for this request`
  6. Log out. Sign in as the supplier and open **Open opportunities**.
    - expect: no row for `City {tag}`
  7. Open **My options**.
    - expect: `Property {tag}` shows status `selected`
    - expect: **Withdraw** is not on that row
  8. Activate **View request**.
    - expect: request status `selected`
    - expect: **Add an option** is not shown
  9. From the supplier session, `POST /api/requests/{id}/options` with a complete option payload.
    - expect: status `400`
    - expect: error `This request is no longer accepting options`

#### 7.2. selecting-one-option-declines-the-other

**File:** `e2e/matching/selecting-one-option-declines-the-other.spec.ts`

**Assumptions:** Two suppliers, `{tag}` and `{tag}-b`, each submitted one option on the same `City {tag}` request. Property names are `Property {tag}` and `Property {tag}-b`.

**Success:** The chosen option is `selected` and the other is `declined`. The request leaves **Open opportunities** for both suppliers. The declined supplier cannot withdraw.

**Failure:** Both stay `submitted`, both become `selected`, or either supplier still sees the city on **Open opportunities**.

**Steps:**
  1. As the requester, open `City {tag}`.
    - expect: two option cards, both `submitted`
    - expect: request status `options received`
  2. Activate **Select this option** on `Property {tag}`.
    - expect: `Property {tag}` is `selected`
    - expect: `Property {tag}-b` is `declined`
    - expect: request status `selected`
    - expect: no **Select this option** buttons remain
  3. As supplier `{tag}-b`, open **Open opportunities**.
    - expect: no row for `City {tag}`
  4. Open **My options**.
    - expect: `Property {tag}-b` is `declined`
    - expect: **Withdraw** is absent
  5. As supplier `{tag}`, open **Open opportunities**.
    - expect: no row for `City {tag}`
  6. Open **My options**.
    - expect: `Property {tag}` is `selected`

#### 7.3. withdrawing-the-last-option-reopens-the-request

**File:** `e2e/matching/withdrawing-the-last-option-reopens-the-request.spec.ts`

**Assumptions:** One supplier has the only `submitted` option on an `options received` request for `City {tag}`.

**Success:** Withdraw has no dialog, the option becomes `withdrawn`, the request returns to `open`, the same supplier can submit again, and **Request details** then shows the new submitted option with **Add an option** hidden.

**Failure:** The request stays `options received`, **Add an option** stays hidden after withdraw, or after resubmit the detail still shows the withdrawn property or still offers **Add an option**.

**Steps:**
  1. As the supplier, open **My options** and activate **Withdraw** on `Property {tag}`.
    - expect: that row’s status is `withdrawn`
    - expect: **Withdraw** is gone
  2. Open the `City {tag}` opportunity.
    - expect: request status `open`
    - expect: **Your option** shows `withdrawn`
    - expect: **Add an option** is shown
  3. Submit a new option named `Property {tag} again` with the standard property fields.
    - expect: **My options** shows the new row as `submitted`
    - expect: the withdrawn row is still listed as `withdrawn`
  4. Reopen the `City {tag}` opportunity from **View request** on the new `submitted` row.
    - expect: request status `options received`
    - expect: **Your option** shows `Property {tag} again` and status `submitted`
    - expect: **Your option** does not show the withdrawn property as the current offer
    - expect: **Add an option** is not shown
  5. As the requester, open the request.
    - expect: status `options received`
    - expect: the new property is `submitted` and offers **Select this option**
    - expect: the withdrawn property does not offer **Select this option**

#### 7.4. cancelling-declines-submitted-options-and-removes-the-opportunity

**File:** `e2e/matching/cancelling-declines-submitted-options-and-removes-the-opportunity.spec.ts`

**Assumptions:** `City {tag}` is `options received` with one `submitted` option from supplier `{tag}`. A second supplier, `{tag}-b`, has not bid.

**Success:** Cancel is immediate. The request is `cancelled`, the offer is `declined`, and only the supplier who already bid can still open the detail. An outsider supplier cannot open the cancelled request.

**Failure:** The request remains in **Open opportunities**, the option stays `submitted`, or supplier `{tag}-b` can see the guest contact.

**Steps:**
  1. As the requester, open `City {tag}` and activate **Cancel request**. There is no confirmation dialog.
    - expect: status `cancelled`
    - expect: the option status is `declined`
    - expect: **Cancel request** is gone
    - expect: **Select this option** is gone
  2. Reload, then return to **My requests**.
    - expect: the `City {tag}` row is `cancelled`
  3. As supplier `{tag}`, open **Open opportunities**.
    - expect: no row for `City {tag}`
  4. Open **My options** and activate **View request** for the declined offer.
    - expect: the detail loads
    - expect: request status `cancelled`
    - expect: **Add an option** is absent
    - expect: **Withdraw** is absent
  5. As supplier `{tag}-b`, open **Open opportunities**.
    - expect: no row for `City {tag}`
  6. Still as supplier `{tag}-b`, open `/opportunities/{requestId}` directly.
    - expect: text `You do not have access to this request`
    - expect: **Add an option** is not shown
    - expect: `Guest {tag}` is not shown

#### 7.5. cancel-is-available-while-open-and-blocked-after-selection

**File:** `e2e/matching/cancel-is-available-while-open-and-blocked-after-selection.spec.ts`

**Assumptions:** Requester `{tag}` can create two requests: one left `open`, one driven to `selected`.

**Success:** An open request can be cancelled with no options. The cancelled detail does not claim suppliers can still respond. A selected request has no cancel control and is gone from **Open opportunities**.

**Failure:** Cancel remains after selection, cancelling an open request leaves it `open`, or the cancelled empty state still says suppliers can respond.

**Steps:**
  1. Submit a standard request for `City {tag}-open` and activate **Cancel request**.
    - expect: status `cancelled`
    - expect: **Cancel request** is gone
    - expect: `No options yet. Suppliers can respond while this request is open.` is not shown
    - expect: the page does not say that suppliers can still respond
  2. From the requester session, `PATCH /api/requests/{openRequestId}/cancel` again.
    - expect: status `400`
    - expect: error `This request can no longer be cancelled`
  3. Submit a second request for `City {tag}-selected`. As the supplier, submit the standard option. As the requester, select it.
    - expect: status `selected`
    - expect: **Cancel request** is not shown
  4. As the supplier, confirm `City {tag}-open` is not on **Open opportunities** and `City {tag}-selected` is not on **Open opportunities**.

#### 7.6. supplier-without-an-option-cannot-open-a-closed-request

**File:** `e2e/matching/supplier-without-an-option-cannot-open-a-closed-request.spec.ts`

**Assumptions:** One request `City {tag}` is `selected`. A second request `City {tag}-cancelled` is `cancelled` with no options. Supplier `{tag}-b` never submitted an option on either. Supplier `{tag}` submitted the selected option.

**Success:** The outsider gets the access error on both closed requests. The supplier who participated can still open the selected detail.

**Failure:** The outsider sees the guest contact or an **Add an option** button.

**Steps:**
  1. As supplier `{tag}-b`, open the selected request URL directly.
    - expect: text `You do not have access to this request`
    - expect: **Add an option** is not shown
    - expect: `Guest {tag}` is not shown
  2. Still as supplier `{tag}-b`, open the cancelled request URL directly.
    - expect: text `You do not have access to this request`
    - expect: **Add an option** is not shown
  3. As supplier `{tag}`, open the selected URL from **View request**.
    - expect: heading `Request details`
    - expect: the request summary is visible

#### 7.7. withdrawing-while-another-option-remains-keeps-options-received

**File:** `e2e/matching/withdrawing-while-another-option-remains-keeps-options-received.spec.ts`

**Assumptions:** Two suppliers have each submitted one option on the same `City {tag}` request. Status is `options received`.

**Success:** When one supplier withdraws, the request stays `options received` because the other submitted option remains. The remaining city stays on **Open opportunities**.

**Failure:** The request returns to `open`, or the remaining option disappears.

**Steps:**
  1. As supplier `{tag}`, open **My options** and activate **Withdraw** on `Property {tag}`.
    - expect: that row is `withdrawn`
  2. Open **Open opportunities**.
    - expect: the `City {tag}` row is still listed
    - expect: that row shows status `options received`
  3. Open the `City {tag}` opportunity.
    - expect: request status `options received`
    - expect: **Your option** shows `withdrawn`
    - expect: **Add an option** is shown
  4. As the requester, open the request.
    - expect: status `options received`
    - expect: `Property {tag}-b` is still `submitted` and offers **Select this option**
    - expect: `Property {tag}` is `withdrawn` and does not offer **Select this option**

#### 7.8. closed-request-api-contracts

**File:** `e2e/matching/closed-request-api-contracts.spec.ts`

**Assumptions:** `{tag}` can create one cancelled request and one selected request. Keep the requester and supplier sessions available for API calls.

**Success:** After close, cancel, select, and new-option calls return the documented `400` messages.

**Failure:** Any of those calls succeeds, or the error text differs.

**Steps:**
  1. As the requester, submit `City {tag}-cancelled` and cancel it.
    - expect: status `cancelled`
  2. `PATCH /api/requests/{cancelledId}/cancel`.
    - expect: status `400`
    - expect: error `This request can no longer be cancelled`
  3. As the supplier, `POST /api/requests/{cancelledId}/options` with a complete option payload.
    - expect: status `400`
    - expect: error `This request is no longer accepting options`
  4. As the requester, submit `City {tag}-selected`. As the supplier, submit `Property {tag}`. As the requester, select that option and keep its id.
    - expect: status `selected`
  5. `POST /api/requests/{selectedId}/select-option` with that option id.
    - expect: status `400`
    - expect: error `An option cannot be selected for this request`
  6. `PATCH /api/requests/{selectedId}/cancel`.
    - expect: status `400`
    - expect: error `This request can no longer be cancelled`
  7. As a second supplier who never bid, `POST /api/requests/{selectedId}/options` with a complete option payload.
    - expect: status `400`
    - expect: error `This request is no longer accepting options`

### 8. Passwords and session

**Seed:** `e2e/seed.spec.ts`

#### 8.1. signed-in-user-changes-password-and-must-use-the-new-one

**File:** `e2e/passwords/signed-in-user-changes-password-and-must-use-the-new-one.spec.ts`

**Assumptions:** Requester `{tag}` signs in with `HarborStay1`.

**Success:** The signed-in change sticks, the old password fails, and the new one reaches **My requests**.

**Failure:** The success banner is missing, or the old password still signs in.

**Steps:**
  1. Sign in as the requester. Activate **Reset password** in the nav.
    - expect: URL pathname is exactly `/account/password`
    - expect: heading `Reset password`
    - expect: fields Current password, New password, and Confirm new password
    - expect: button `Update password`
  2. Type `HarborStay1` into Current password and `HarborStay2` into both new-password fields. Activate **Update password**.
    - expect: text `Password updated.`
    - expect: all three fields are empty
    - expect: the nav still shows the requester; the session was not logged out
  3. Activate **Log out**.
    - expect: URL pathname is exactly `/login`
    - expect: heading `Sign in`
  4. Sign in with `HarborStay1`.
    - expect: text `Invalid email or password`
  5. Sign in with `HarborStay2`.
    - expect: URL pathname is exactly `/requests`
    - expect: heading `Your housing requests`

#### 8.2. password-change-rejects-a-mismatch-and-a-reused-password

**File:** `e2e/passwords/password-change-rejects-a-mismatch-and-a-reused-password.spec.ts`

**Assumptions:** Requester `{tag}` is signed in on `/account/password` with current password `HarborStay1`.

**Success:** Mismatch is client-side. Reuse and a wrong current password are server-side. The working password stays `HarborStay1`.

**Failure:** Any of those attempts shows `Password updated.`

**Steps:**
  1. Type `HarborStay1` as the current password, `HarborStay2` as the new password, and `HarborStay3` as the confirmation. Activate **Update password**.
    - expect: text `Passwords do not match`
    - expect: URL pathname stays exactly `/account/password`
  2. Type `HarborStay1` into Current password and into both new-password fields. Activate **Update password**.
    - expect: text `New password must be different from the current password`
  3. Type `wrong-current` into Current password and `HarborStay2` into both new-password fields. Activate **Update password**.
    - expect: text `Current password is incorrect`
  4. Log out and sign in with `HarborStay1`.
    - expect: URL pathname is exactly `/requests`

#### 8.3. signed-out-reset-lets-the-user-sign-in-with-the-new-password

**File:** `e2e/passwords/signed-out-reset-lets-the-user-sign-in-with-the-new-password.spec.ts`

**Assumptions:** Supplier `{tag}` exists with password `HarborStay1`. Browser is signed out.

**Success:** Reset sends the supplier to shared login with the success notice, and only the new password works.

**Failure:** The notice is missing, or the old password still works.

**Steps:**
  1. Open `/reset-password`. Enter the supplier email, current password `HarborStay1`, and new password `HarborStay2` in both new-password fields. Activate **Reset password**.
    - expect: URL pathname is exactly `/login`
    - expect: text `Password updated. Sign in with your new password.`
  2. Sign in with `HarborStay1`.
    - expect: text `Invalid email or password`
  3. Sign in with `HarborStay2`.
    - expect: URL pathname is exactly `/opportunities`

Do not run this flow against the seeded admin. A successful admin reset would replace `ADMIN_PASSWORD` and send the admin to `/admin/login` with the same notice. That redirect is implemented, and it is omitted here so the suite does not rotate the only admin secret.

#### 8.4. reload-keeps-the-session-until-logout

**File:** `e2e/passwords/reload-keeps-the-session-until-logout.spec.ts`

**Assumptions:** Each role can sign in. Log out between roles.

**Success:** Reload and the HarborStay brand link keep the role home. Logout makes the next protected visit bounce to the right login.

**Failure:** Reload returns to **Sign in** while the user had not logged out, or a requester logout lands on admin login.

**Steps:**
  1. Sign in as the requester. Reload on `/requests`.
    - expect: heading `Your housing requests`
  2. Activate the **HarborStay** brand.
    - expect: URL pathname is exactly `/requests`
  3. Activate **Log out**, then open `/requests`.
    - expect: the logout URL pathname is exactly `/login`
    - expect: the later visit pathname is also exactly `/login`
  4. Sign in as the supplier. Reload on `/opportunities`, then activate **HarborStay**.
    - expect: heading `Open opportunities` both times
  5. Log out.
    - expect: URL pathname is exactly `/login`
  6. Sign in as admin. Reload on `/admin/users`, then activate **HarborStay**.
    - expect: heading `People and accounts` both times
  7. Log out and open `/admin/users`.
    - expect: URL pathname is exactly `/admin/login`

#### 8.5. password-shorter-than-eight-is-rejected-on-reset-and-change

**File:** `e2e/passwords/password-shorter-than-eight-is-rejected-on-reset-and-change.spec.ts`

**Assumptions:** Requester `{tag}` exists with password `HarborStay1`. Do not use the seeded admin.

**Success:** A new password shorter than 8 characters is rejected by the UI and by the API on both reset surfaces. The original password still works.

**Failure:** `Password updated.` appears, or `HarborStay1` stops working.

**Steps:**
  1. Open `/reset-password`. Enter the requester email, current password `HarborStay1`, and `short12` in both new-password fields. Activate **Reset password**.
    - expect: the New password field fails its 8-character minimum
    - expect: URL pathname stays exactly `/reset-password`
    - expect: `Password updated. Sign in with your new password.` is not shown
  2. `POST /api/auth/reset-password` with the same email, current password `HarborStay1`, and new password `short12`.
    - expect: status `400`
    - expect: error `New password must be at least 8 characters`
  3. Sign in as the requester and open `/account/password`. Enter current password `HarborStay1` and `short12` in both new-password fields. Activate **Update password**.
    - expect: the New password field fails its 8-character minimum
    - expect: `Password updated.` is not shown
  4. `POST /api/auth/change-password` with current password `HarborStay1` and new password `short12`.
    - expect: status `400`
    - expect: error `New password must be at least 8 characters`
  5. Log out and sign in with `HarborStay1`.
    - expect: URL pathname is exactly `/requests`

## Out of scope

- Disabling an account. The user model has `disabled`, and the API rejects it, but **People and accounts** has no disable control.
- `invited` users. Admin create always stores `active`.
- A second run of the admin seed. It does not rotate the password; that is an operations check, not a browser flow.
- CORS, unless a later pass adds a cheap API check. Cookie auth depends on same-site requests through the proxy.
- Exact browser tooltip wording for native email and `minLength` validation on Firefox and WebKit. Assert that the field is invalid and that no API error banner appears. The Chromium strings observed on this machine were `Please fill out this field.` and `Please include an '@' in the email address. 'not-an-email' is missing an '@'.`
- Rotating the seeded admin password.
