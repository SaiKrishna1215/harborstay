# HarborStay

Corporate housing coordination app. Administrators create requester and supplier accounts with an email and password. Requesters submit housing needs, suppliers propose properties, and requesters select one option.

Product behavior, APIs, status rules, and UI map: [KNOWLEDGE.md](KNOWLEDGE.md).

## Stack

- `client/` — React, Vite, React Router
- `server/` — Express, Mongoose, JWT in httpOnly cookies
- MongoDB for users, requests, and options

## Run the full stack in Docker

This is the recommended way to host the whole application: MongoDB, API, and web UI.

```bash
docker compose up --build -d
```

- App: [http://localhost:8081](http://localhost:8081)
- Admin login: [http://localhost:8081/admin/login](http://localhost:8081/admin/login)
- Shared login: [http://localhost:8081/login](http://localhost:8081/login)

On first start, Compose seeds the admin account. Read the generated password from the seed logs:

```bash
docker compose logs seed
```

Optional overrides live in `.env` (see `.env.example`). Stop the stack with `docker compose down`. Database files stay in the `mongo-data` volume.

## Host on Render

Render does not run this Docker Compose stack as one unit. Use one Render Web Service for the UI and API, and MongoDB Atlas for the database.

1. Create a free MongoDB Atlas cluster, database user, and network access for Render.
2. Push this repository to GitHub.
3. In Render, create a Blueprint from `render.yaml`, or create a Web Service with:
   - Build command: `npm ci --include=dev --prefix client && npm run build --prefix client && npm ci --omit=dev --prefix server`
   - Start command: `npm start --prefix server`
   - Health check path: `/api/health`
4. Set `MONGO_URI` to the Atlas connection string, including the `harborstay` database name.
5. After the first deploy, open the Render Shell and run `npm run seed:admin --prefix server`. Save the printed admin password.
6. Sign in at `https://YOUR-SERVICE.onrender.com/admin/login`.

`CLIENT_URL` can stay unset on Render. The server uses `RENDER_EXTERNAL_URL` when `CLIENT_URL` is missing.

## Prerequisites for local Node development

- Node.js 18+
- MongoDB running locally on `mongodb://127.0.0.1:27017`

If MongoDB is not installed, Docker works well:

```bash
docker run -d --name harborstay-mongo -p 27017:27017 mongo:7
```

If that container already exists:

```bash
docker start harborstay-mongo
```

## Setup

From the repository root:

```bash
npm run install:all
cp server/.env.example server/.env
```

Edit `server/.env` if needed. Local defaults:

| Variable     | Purpose                                       |
| ------------ | --------------------------------------------- |
| `MONGO_URI`  | MongoDB connection string                     |
| `JWT_SECRET` | Secret used to sign auth cookies              |
| `CLIENT_URL` | React origin, default `http://localhost:5173` |
| `PORT`       | API port, default `4000`                      |

## Seed the first admin

```bash
npm run seed:admin
```

The script creates `admin@harborstay.local` if no admin exists, prints the email and a generated password **once**, and stores only the password hash. Save that password. Running the script again does not reset it.

## Run locally

Start MongoDB, then:

```bash
npm run dev
```

- App: [http://localhost:5173](http://localhost:5173)
- API: [http://localhost:4000](http://localhost:4000)

You can also run each side separately:

```bash
npm run dev:server
npm run dev:client
```

## How to use it

1. Open `/admin/login` and sign in with the seeded admin.
2. Create a requester and a supplier from `/admin/users` with an email, password, and role.
3. Requesters and suppliers sign in at `/login`. Admins use `/admin/login`.
4. Users can reset their password from `/reset-password` or from **Reset password** after signing in.
5. The requester creates a housing request at `/requests/new`.
6. The supplier opens `/opportunities`, reviews the request, and submits an option.
7. The requester opens the request, compares options, and selects one. Other submitted options are declined.

Requesters can cancel a request while it is `open` or `options_received`. After an option is selected, cancellation is closed.

## End-to-end tests

Playwright tests live in `e2e/` and use role-based locators. Start the app first, then run the suite from the repository root.

```bash
npm install
npx playwright install
npm test
```

By default tests hit the Docker app at [http://localhost:8081](http://localhost:8081). Point them at the local Vite app with:

```bash
BASE_URL=http://localhost:5173 npm test
```

Useful commands:

| Command | Purpose |
| --- | --- |
| `npm test` | Run the Playwright suite |
| `npm run test:e2e:ui` | Open Playwright UI mode |
| `npm run test:e2e:headed` | Run with a visible browser |
| `npm run test:e2e:report` | Open the last HTML report |

Do not hard-code the seeded admin password. Read it from seed logs and pass `ADMIN_EMAIL` and `ADMIN_PASSWORD` in the environment when a test needs an admin session. See `e2e/.env.example`.

The seed test is `e2e/seed.spec.ts`. Test plans go in `specs/`. Browser automation with Playwright CLI is documented in `.claude/skills/playwright-cli/SKILL.md`. If the global `playwright-cli` command is unavailable, use `npx playwright cli`.

## GitHub Actions

The regression suite runs in GitHub Actions from `.github/workflows/regression.yml`.

- Open a pull request to run the suite before merge.
- Pushes to `main` also run the suite.
- The workflow starts the Docker app, reads the seeded admin password from Compose logs, and runs `npm test`.

Protect `main` with a required **Playwright regression** check so a pull request cannot merge until the suite passes. GitHub Actions starts after a branch is pushed; the pull request is the gate before those changes land on `main`.

## Auth notes

- JWT is stored in an httpOnly cookie.
- Every protected API route checks the user role.
- Admin login rejects requester and supplier accounts. Shared login rejects admin accounts.
- Passwords are hashed with bcrypt.
- Admins can set a new password for an existing user from the accounts table.

## Project layout

```
client/              React UI, nginx image
server/              Express API, models, seed script
e2e/                 Playwright tests
specs/               Playwright test plans
playwright.config.js Playwright runner config
compose.yaml         MongoDB + API + web
render.yaml          Render Blueprint for UI + API
.env.example         Docker Compose overrides
server/.env.example
README.md
KNOWLEDGE.md
```
