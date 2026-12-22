# HarborStay knowledge document

HarborStay is a corporate housing coordination app. An administrator creates requester and supplier accounts. A requester submits a housing need. Suppliers propose properties. The requester selects one option.

This document describes the product, architecture, data, APIs, UI, and business rules as implemented in this repository. Use it as the source of truth for onboarding, debugging, and end-to-end test design.

## 1. Product purpose

HarborStay sits between three kinds of people:

| Role | Job in the app |
|---|---|
| **Admin** | Creates requester and supplier accounts, sets passwords |
| **Requester** | Submits housing needs, reviews supplier options, selects one stay or cancels |
| **Supplier** | Browses open opportunities, submits a property option, withdraws an unused offer |

There is no public self-registration. Accounts exist only after an admin creates them (or after the seed script creates the first admin).

Happy path:

1. Admin signs in and creates a requester and a supplier.
2. Requester signs in and submits a housing request (`open`).
3. Supplier signs in, opens the opportunity, and submits an option. The request becomes `options_received`.
4. Requester compares options and selects one. The request becomes `selected`. Other submitted options become `declined`.
5. Cancellation is allowed only while the request is `open` or `options_received`. After selection, the request is closed.

## 2. Architecture

```
Browser
  │
  ├─ local:  Vite :5173  ──proxy /api──►  Express :4000  ──►  MongoDB :27017
  │
  └─ Docker: nginx :8081 ──proxy /api──►  Express :4000  ──►  MongoDB (compose)
```

| Layer | Location | Technology |
|---|---|---|
| UI | `client/` | React 18, Vite 6, React Router 6 |
| API | `server/` | Express 4, Mongoose 8, JWT, bcrypt |
| Data | MongoDB | Users, housing requests, housing options |
| Packaging | `compose.yaml` | MongoDB 7, API image, nginx web image, one-shot admin seed |

The browser always talks to `/api` on the same origin. Locally, Vite proxies `/api` to `http://localhost:4000`. In Docker, nginx proxies `/api/` to `http://api:4000`. Auth uses an httpOnly cookie, so the client always sends `credentials: 'include'`.

### Runtime URLs

| Mode | App | API | Admin login | Shared login |
|---|---|---|---|---|
| Local Node | http://localhost:5173 | http://localhost:4000 | `/admin/login` | `/login` |
| Docker Compose | http://localhost:8081 | proxied through the web container | `/admin/login` | `/login` |

Health check: `GET /api/health` returns `{ "ok": true }`.

## 3. Repository layout

```
client/                 React UI
  src/App.jsx           Routes and role redirects
  src/api.js            Fetch wrapper, amenity list, date/money helpers
  src/context/          Session bootstrap via GET /api/auth/me
  src/pages/            Screens
  src/components/       Layout, route guards, badges, request summary
  nginx.conf            Docker: SPA fallback + /api proxy
  Dockerfile            Multi-stage Vite build → unprivileged nginx
server/                 Express API
  src/index.js          App bootstrap, CORS, route mounts
  src/routes/           auth, admin, requests, options
  src/models/           User, HousingRequest, HousingOption
  src/middleware/       Cookie JWT auth and role checks
  src/utils/            Validation, cookies, password generation
  src/scripts/seedAdmin.js
e2e/                    Playwright tests
specs/                  Playwright test plans
playwright.config.js    Playwright runner config
compose.yaml            mongo + seed + api + web
.env.example            Compose overrides
server/.env.example     Local API env
README.md               Setup and run instructions
KNOWLEDGE.md            This document
```

## 4. How to run

### Docker (recommended full stack)

```bash
docker compose up --build -d
docker compose logs seed
```

On first start, the `seed` service creates the admin if none exists and prints the generated password once. Database files persist in the `mongo-data` volume. Stop with `docker compose down`.

Compose defaults (override in `.env`):

| Variable | Default |
|---|---|
| `JWT_SECRET` | `harborstay-docker-dev-secret-change-me` |
| `CLIENT_URL` | `http://localhost:8081` |
| `WEB_PORT` | `8081` |
| `COOKIE_SECURE` | `false` |
| `ADMIN_EMAIL` | `admin@harborstay.local` |

The web container binds `127.0.0.1:${WEB_PORT}:8080`. The API is not published on the host; only nginx is.

### Local Node

Prerequisites: Node.js 18+, MongoDB on `mongodb://127.0.0.1:27017`.

```bash
npm run install:all
cp server/.env.example server/.env
npm run seed:admin
npm run dev
```

Local API env:

| Variable | Purpose | Default |
|---|---|---|
| `MONGO_URI` | MongoDB connection | required |
| `JWT_SECRET` | Signs auth cookies | required |
| `CLIENT_URL` | CORS origin | `http://localhost:5173` |
| `PORT` | API port | `4000` |
| `COOKIE_SECURE` | Force Secure cookie flag | unset; true when `NODE_ENV=production` |

`npm run seed:admin` creates `admin@harborstay.local` only if no admin exists. It prints the password once and stores only the bcrypt hash. Re-running the script does not reset the password.

Root scripts: `dev`, `dev:server`, `dev:client`, `seed:admin`, `start:mongo`, `docker:up`, `docker:logs`, `docker:down`, `test`, `test:e2e`, `test:e2e:ui`, `test:e2e:headed`, `test:e2e:report`.

## 5. Authentication and session

### Cookie

| Property | Value |
|---|---|
| Name | `harborstay_token` |
| Contents | JWT with `sub` (user id) and `role` |
| Lifetime | 7 days |
| Flags | `httpOnly`, `sameSite: lax`, `path: /` |
| Secure | `COOKIE_SECURE=true`, or `NODE_ENV=production` unless `COOKIE_SECURE=false` |

The client never reads the token. On load, `AuthProvider` calls `GET /api/auth/me`. A 401 means signed out.

### Login split

| Page | Endpoint | Who may sign in |
|---|---|---|
| `/login` | `POST /api/auth/login` | requester, supplier |
| `/admin/login` | `POST /api/auth/admin/login` | admin only |

Rules:

- Invalid email format or empty password → `400 Email and password are required`.
- Unknown email or wrong password → `401 Invalid email or password`.
- Requester/supplier on admin login → `403 Admin login is required for this account type`.
- Admin on shared login → `403 Administrators must sign in at the admin login page`.
- No password hash → `403 This account does not have a password yet. Ask an administrator to set one.`
- `status === 'disabled'` → `403 This account has been disabled`.
- Successful login of a non-active, non-disabled account sets `status` to `active`.

After login, the UI routes:

- admin → `/admin/users`
- supplier → `/opportunities`
- requester → `/requests`

Logout (`POST /api/auth/logout`) clears the cookie. Admins are sent to `/admin/login`; everyone else to `/login`.

### Password rules

- Minimum length: 8 characters.
- Stored with bcrypt, cost 12.
- New password must differ from the current password.
- Admin-created users start `active` with a password the admin chose.

Password change surfaces:

| Surface | Endpoint | Auth |
|---|---|---|
| `/reset-password` (signed out) | `POST /api/auth/reset-password` | email + current password + new password |
| `/account/password` (signed in; nav label **Reset password**) | `POST /api/auth/change-password` | current password + new password |
| Admin accounts table **Save** | `PATCH /api/admin/users/:id/password` | admin session; target cannot be an admin |

Reset-password for a missing or disabled user returns `401 Invalid email or password`. After a successful signed-out reset, the UI sends admins to `/admin/login` and others to `/login` with the notice `Password updated. Sign in with your new password.`

### Authorization

Every protected API route runs `authenticate`, which:

1. Reads `harborstay_token`.
2. Verifies the JWT.
3. Loads the user and requires `status === 'active'`.

`requireRole(...)` then returns `403 You do not have access to this resource` on a role mismatch.

UI `ProtectedRoute`:

- While session is loading: `Loading…`
- Signed out on `/admin/*` → `/admin/login`; otherwise → `/login`
- Wrong role → that role’s home (`/admin/users`, `/opportunities`, or `/requests`)

Unknown UI paths redirect to `/`.

## 6. Data model

### User (`users`)

| Field | Notes |
|---|---|
| `email` | Unique, lowercased, trimmed |
| `passwordHash` | bcrypt; may be null on legacy/incomplete accounts |
| `role` | `admin` \| `requester` \| `supplier` |
| `status` | `invited` \| `active` \| `disabled`; new accounts are `active` |
| `name`, `phone`, `company` | Optional profile fields |
| timestamps | `createdAt`, `updatedAt` |

`toSafeJSON()` never returns `passwordHash`. Admin user lists exclude admin accounts.

### HousingRequest (`housingrequests`)

Owned by one requester. Status: `open` \| `options_received` \| `selected` \| `cancelled`.

Contact: `fullName`, `email`, `phone`, `company`.

Stay: `destinationCity`, `stateRegion`, `country`, `neighborhood`, `checkInDate`, `checkOutDate`, `lengthOfStay` (nights, computed server-side), `unitsNeeded`, `adults`, `children`.

Unit: `bedrooms`, `bathrooms`, `furnished` (`yes` \| `no` \| `preferred`).

Budget: `minPrice`, `maxPrice`, `rateType` (`nightly` \| `monthly`), `currency` (default `USD`).

Other: `amenities[]`, `housekeeping` (`none` \| `weekly` \| `biweekly` \| `monthly`), pet fields, parking fields, `accessibilityNeeds`, `comments` (max 900).

`selectedOptionId` is set when the requester chooses an option.

### HousingOption (`housingoptions`)

Belongs to one request and one supplier. Status: `submitted` \| `selected` \| `declined` \| `withdrawn`.

Property: `propertyName`, `streetAddress`, `unitNumber`, `city`, `stateRegion`, `postalCode`, `country`.

Offer: `availableFrom`, `availableTo`, `offeredRate`, `rateType`, `currency`, `rateIncludes`.

Unit: `bedrooms`, `bathrooms`, `furnished`, `maxOccupancy`, `amenities[]`.

Pets: `petsAllowed`, `maxPets`, `petSizeBreedLimits`, `petFee`.

Parking: `parkingAvailable`, `parkingSpaces`, `parkingType` (`covered` \| `garage` \| `either` \| `street`), `parkingFee` (`included` \| `extra`).

Other: `housekeeping`, `accessibilityFeatures`, `supplierNotes` (max 900).

Index: `{ requestId, supplierId }`. A supplier may have at most one `submitted` or `selected` option per request. After a withdraw, they may submit again.

### Allowed amenities

`Wi-Fi`, `full kitchen`, `laundry in unit`, `laundry on site`, `dedicated workspace`, `parking`, `pet friendly`, `gym`, `pool`, `air conditioning`, `utilities included`.

Unknown amenity strings are dropped during validation.

## 7. Status machines

### Request

```
                 first option submitted
        open ──────────────────────────► options_received
         │                                    │
         │ cancel                             │ cancel
         ▼                                    ▼
     cancelled ◄──────────────────────── cancelled
         ▲
         │ last submitted option withdrawn
         │ (options_received → open)

        open or options_received
                 │ requester selects an option
                 ▼
              selected     (terminal for cancel/select)
```

| From | Event | To | Side effects |
|---|---|---|---|
| (create) | Requester submits | `open` | — |
| `open` | First option submitted | `options_received` | Option `submitted` |
| `options_received` | Additional option | `options_received` | Option `submitted` |
| `options_received` | Last submitted option withdrawn | `open` | Option `withdrawn` |
| `open` or `options_received` | Requester cancels | `cancelled` | Remaining `submitted` options → `declined` |
| `open` or `options_received` | Requester selects an option | `selected` | Chosen option → `selected`; other `submitted` options → `declined` |
| `selected` or `cancelled` | Cancel, select, or new option | rejected | `400` |

### Option

```
submitted ──requester selects──► selected
    │
    ├──requester selects another──► declined
    ├──requester cancels request──► declined
    └──supplier withdraws─────────► withdrawn
```

Only `submitted` options can be withdrawn, and only while the parent request is still `open` or `options_received`.

## 8. API catalog

All JSON. Errors look like `{ "error": "..." }` and sometimes `{ "error": "Validation failed", "errors": { field: message } }`.

### Public / session

| Method | Path | Auth | Result |
|---|---|---|---|
| GET | `/api/health` | none | `{ ok: true }` |
| POST | `/api/auth/login` | none | Sets cookie; `{ user }` |
| POST | `/api/auth/admin/login` | none | Sets cookie; `{ user }` |
| POST | `/api/auth/logout` | none | Clears cookie; `{ ok: true }` |
| GET | `/api/auth/me` | cookie | `{ user }` |
| POST | `/api/auth/reset-password` | none | `{ ok: true, role }` |
| POST | `/api/auth/change-password` | cookie | `{ ok: true }` |

### Admin

All require admin.

| Method | Path | Result |
|---|---|---|
| GET | `/api/admin/users` | `{ users }` newest first; no admins |
| POST | `/api/admin/users` | `201 { user }`. Body: `email`, `password`, `role` (`requester`\|`supplier`), optional `name` |
| PATCH | `/api/admin/users/:id/password` | `{ user }`. Body: `password` |

Create-user failures: invalid email `400`, password &lt; 8 `400`, bad role `400`, duplicate email `409 An account with this email already exists`.

### Requests

All require a signed-in user. Admin has no request routes.

| Method | Path | Role | Behavior |
|---|---|---|---|
| GET | `/api/requests` | requester | Own requests, newest first |
| GET | `/api/requests` | supplier | All requests in `open` or `options_received` |
| POST | `/api/requests` | requester | `201 { request }`, status `open` |
| GET | `/api/requests/:id` | requester | Own request plus all options (supplier populated). Other requester’s request → `403` |
| GET | `/api/requests/:id` | supplier | Request plus `myOption`. Visible if request is open/`options_received`, or if this supplier already has an option |
| PATCH | `/api/requests/:id/cancel` | requester | Owner only; only `open`/`options_received` |
| POST | `/api/requests/:id/select-option` | requester | Body `{ optionId }`. Option must belong to the request and be `submitted` |
| POST | `/api/requests/:id/options` | supplier | `201 { option, request }`. Duplicate active option → `409 You have already submitted an option for this request` |

### Options

Supplier only.

| Method | Path | Behavior |
|---|---|---|
| GET | `/api/options` | This supplier’s options, newest first, with a short `request` summary |
| PATCH | `/api/options/:id/withdraw` | Own `submitted` option only |

Serialized documents expose `id` (string) and omit `_id` / `__v`. Dates are ISO strings. Requester option lists include `supplier: { id, name, email, company, phone }`.

## 9. Validation

Server validation is authoritative. The UI also checks a subset of fields before submit.

### Housing request

Required: full name, valid email, phone, destination city, state/region, country, check-in, check-out (must be after check-in), adults ≥ 1, children ≥ 0, bedrooms ≥ 0, bathrooms ≥ 0, furnished, min/max price ≥ 0 with max ≥ min, rate type, housekeeping, bringing pets, parking needed.

If bringing pets: pet count ≥ 1, type, breed, weight.

If parking needed: spaces ≥ 1, type `covered` \| `garage` \| `either`.

`unitsNeeded` defaults to 1 and must be ≥ 1. `lengthOfStay` is computed as whole nights between check-in and check-out. Comments ≤ 900 characters.

UI defaults on **New request**: units 1, adults 1, children 0, bedrooms 1, bathrooms 1, furnished `preferred`, rate `monthly`, currency `USD`, housekeeping `none`, pets no, parking no. Contact fields prefill from the signed-in user when present.

### Housing option

Required: property name, street, city, state/region, postal code, country, available from/to (to after from), offered rate ≥ 0, rate type, bedrooms, bathrooms, furnished, max occupancy ≥ 1, pet policy, parking availability, housekeeping.

If pets allowed: max pets ≥ 1.

If parking available: spaces ≥ 1, type including `street`, fee `included` \| `extra`.

Supplier notes ≤ 900 characters.

The new-option form prefills city, state, country, dates, rate type, currency, bedrooms, bathrooms, amenities, and housekeeping from the request. If the request furnished preference is `preferred`, the form defaults furnished to `yes`.

## 10. UI map

The app has no `data-testid` attributes. Screens are identified by headings, labels, button text, and links.

### Public screens

| Path | Heading | Key controls |
|---|---|---|
| `/login` | Sign in | Email, Password, **Sign in**, links to Reset password and admin login |
| `/admin/login` | Admin sign in | Email, Password, **Sign in as admin** |
| `/reset-password` | Reset password | Email, Current password, New password, Confirm new password, **Reset password** |

Shared-login copy: “Requesters and suppliers use this page.” Admin-login copy: “Create requester and supplier accounts with an email and password.”

### Signed-in chrome

Top bar brand: **HarborStay** / “Corporate housing desk”.

| Role | Nav |
|---|---|
| Admin | Users, Reset password, user chip, Log out |
| Requester | My requests, New request, Reset password, user chip, Log out |
| Supplier | Opportunities, My options, Reset password, user chip, Log out |

`/` redirects by role. Signed-out `/` goes to `/login`.

### Admin — `/admin/users`

Heading: **People and accounts**.

Create form: Email, Name (optional), Password (hint: at least 8 characters), Role (Requester / Supplier), **Create user**.

Success: `Account created. Share the email and password with the user so they can sign in.`

Accounts table columns: Email, Name, Role, Status, Created, Set password. Empty: `No users yet.` Each row has a **New password** field and **Save**. Success: `Password updated. The user can sign in with the new password.`

### Requester

| Path | Heading | Notes |
|---|---|---|
| `/requests` | Your housing requests | **New request**. Empty: `No requests yet. Start with the housing needs form.` Table: Destination, Stay, Budget, Status, **Open** |
| `/requests/new` | Housing needs | Sections: Contact, Stay, Unit, Budget, Amenities and housekeeping, Pets, Parking, Other. Submit: **Submit request** |
| `/requests/:id` | Review housing options | Request summary, **Cancel request** while open, supplier option cards, **Select this option** on submitted options. Empty options: `No options yet. Suppliers can respond while this request is open.` |
| `/account/password` | Reset password | **Update password**. Success: `Password updated.` |

Status badges render the raw status with underscores replaced by spaces (`options received`, `open`, `selected`, `cancelled`).

### Supplier

| Path | Heading | Notes |
|---|---|---|
| `/opportunities` | Open opportunities | Empty: `No open requests right now.` Table: Destination, Stay, Need, Budget, Status, **View** |
| `/opportunities/:id` | Request details | Summary; **Your option** if one exists; **Add an option** if the request is still accepting and this supplier has no active option |
| `/opportunities/:id/options/new` | Submit a housing option | Split layout: request summary + property form. **Submit option** then navigates to `/options` |
| `/options` | Options you submitted | Empty: `You have not submitted any options yet.` **View request**, **Withdraw** on submitted options |

After a successful option submit, the supplier lands on **Options you submitted**, not back on the opportunity.

## 11. End-to-end journeys

### Journey A — provision accounts

1. Open `/admin/login`, sign in as the seeded admin.
2. Create `requester@example.com` with role Requester and a password of 8+ characters.
3. Create `supplier@example.com` with role Supplier.
4. Confirm both rows appear in Accounts with status `active`.

### Journey B — request, offer, select

1. Sign in as the requester at `/login`. Land on `/requests`.
2. Open **New request**, fill required stay/budget fields, **Submit request**. Land on request detail. Status `open`.
3. Sign in as the supplier. The request appears under **Open opportunities**.
4. **View** → **Add an option** → fill property fields → **Submit option**. Land on `/options` with status `submitted`.
5. Sign in as the requester, **Open** the request. Status `options received`. **Select this option**.
6. Request status `selected`. Chosen option `selected`. **Cancel request** and **Select this option** disappear.
7. Supplier **My options** shows `selected`.

### Journey C — second supplier declined

If two suppliers submit, selecting one marks the other `declined`.

### Journey D — withdraw restores open

1. One supplier submits. Request is `options_received`.
2. Supplier **Withdraw**. Option `withdrawn`. Request returns to `open`.
3. The same supplier can **Add an option** again.

### Journey E — cancel declines offers

Requester **Cancel request** while `open` or `options_received`. Request `cancelled`. Submitted options become `declined`. Suppliers no longer see the request in the open list unless they already have an option (detail remains reachable).

### Journey F — access control

- Requester cannot open `/admin/users` or `/opportunities`; they are sent to `/requests`.
- Supplier cannot open `/requests`; they are sent to `/opportunities`.
- Admin cannot use `/login`; requester/supplier cannot use `/admin/login`.
- Signed-out visit to `/requests` goes to `/login`. Signed-out visit to `/admin/users` goes to `/admin/login`.
- A requester cannot open another requester’s `/requests/:id` (API `403`).

### Journey G — passwords

- Signed-out reset at `/reset-password` with email + current + new.
- Signed-in change at `/account/password`.
- Admin **Save** on a user row replaces that user’s password.

## 12. Business rules worth testing

1. Admin seed is idempotent: a second seed does not rotate the password.
2. Duplicate account email is rejected.
3. Passwords shorter than 8 characters are rejected in the UI (`minLength`) and on the API.
4. Check-out must be after check-in; option available-to must be after available-from.
5. Max price must be ≥ min price.
6. Pet and parking detail fields appear only when the parent yes/available choice is selected, and those details are required.
7. A supplier cannot submit two active options for the same request.
8. Selecting an option is allowed only for a `submitted` option on an open request owned by that requester.
9. Withdraw is allowed only for the owning supplier, only while `submitted`, and only while the request is still open.
10. Cancelling after selection is rejected: `This request can no longer be cancelled`.
11. Suppliers see only `open` and `options_received` requests in the opportunity list.
12. Dates in the UI are formatted in UTC (`formatDate`), so a `YYYY-MM-DD` value does not shift a day in local timezones behind UTC.
13. Length of stay is nights, not inclusive days. Check-in 2026-04-01 and check-out 2026-04-08 is 7 nights.
14. CORS is locked to `CLIENT_URL` with credentials. Cookie auth depends on same-site requests through the Vite or nginx proxy.

## 13. Error messages (API)

| Situation | Status | Message |
|---|---|---|
| Missing/invalid session | 401 | Authentication required |
| Wrong role | 403 | You do not have access to this resource |
| Bad login credentials | 401 | Invalid email or password |
| Admin using shared login | 403 | Administrators must sign in at the admin login page |
| Non-admin using admin login | 403 | Admin login is required for this account type |
| Disabled account | 403 | This account has been disabled |
| Duplicate email | 409 | An account with this email already exists |
| Request validation | 400 | Validation failed (+ field `errors`) |
| Other requester’s request | 403 | You do not have access to this request |
| Cancel too late | 400 | This request can no longer be cancelled |
| Select too late | 400 | An option cannot be selected for this request |
| Option missing / not submitted | 404 | Option not found |
| Request closed to new options | 400 | This request is no longer accepting options |
| Duplicate supplier option | 409 | You have already submitted an option for this request |
| Withdraw too late | 400 | Only submitted options can be withdrawn / This option can no longer be withdrawn |
| Unhandled server error | 500 | Unexpected server error |

UI form errors also include client-side strings such as `Required`, `Check-out must be after check-in`, `Max must be greater than or equal to min`, and `Passwords do not match`.

## 14. Implementation notes

- The API is CommonJS; the client is ESM.
- Request and option payloads are sanitized in `server/src/utils/validation.js` before insert.
- `POST /api/requests/:id/select-option` is not wrapped in a MongoDB transaction. It saves the chosen option, declines siblings, then updates the request.
- Cancel likewise updates the request, then declines submitted options.
- Supplier opportunity listing is global: every supplier sees every open request, including requester contact details on the detail page.
- User `status` values `invited` and `disabled` exist on the model. The current admin UI always creates `active` users and has no disable control.
- Docker API healthcheck uses Node `fetch` against `/api/health`. Web healthcheck uses `wget` against `/`.
- The API image runs as uid 1001. The web image uses `nginxinc/nginx-unprivileged` on port 8080.
- Playwright is configured in `playwright.config.js`. Tests live in `e2e/` and default to the Docker app at `http://localhost:8081`. Override with `BASE_URL` for the local Vite app at `http://localhost:5173`. Treat the admin password as an environment secret obtained from seed logs.
- GitHub Actions runs the regression suite from `.github/workflows/regression.yml` on pull requests and on pushes to `main`. The workflow starts Docker Compose, reads the seeded admin password from seed logs, and runs `npm test`.

## 15. Suggested Playwright coverage

Use role-based locators (`getByRole`, `getByLabel`, `getByRole('heading')`) because the UI has no test ids.

Priority flows:

1. Admin login success and rejection of a requester on `/admin/login`.
2. Shared login rejection of the admin account.
3. Admin creates requester and supplier; both can sign in.
4. Requester submits a valid request and sees it in the list as `open`.
5. Client and server validation: missing city, inverted dates, inverted budget, pets without details.
6. Supplier submits an option; requester sees `options received` and the property card.
7. Requester selects an option; statuses become `selected`; cancel is gone.
8. Two suppliers; unselected option becomes `declined`.
9. Supplier withdraws; request returns to `open`; resubmit works.
10. Requester cancels; supplier opportunity disappears from the open list.
11. Role redirects and signed-out guards.
12. Password reset (signed out) and change (signed in).
13. Duplicate email and short password on user create.

Keep tests independent: unique emails per run, or a disposable MongoDB database. Do not hard-code the seeded admin password in source; read it from the environment or seed output.

## 16. Glossary

| Term | Meaning |
|---|---|
| Request | A requester’s housing need |
| Opportunity | The same request as seen by a supplier |
| Option | A supplier’s proposed property for one request |
| Open | Request is published and has no submitted options |
| Options received | At least one submitted option exists |
| Selected | Requester chose an option; matching is closed |
| Withdrawn | Supplier pulled a still-pending option |
| Declined | Option lost because another was selected or the request was cancelled |
