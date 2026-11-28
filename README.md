# DiningDesk

DiningDesk is a hall dining wallet and next-day meal token system for university students.
It is based on the dining system of the RUET Student Portal.
A student adds money to a wallet, then buys tomorrow's lunch, dinner or a guest coupon.
A meal manager approves offline recharges, sets the rates and sees how many meals to cook.

Built for CSE 3206 (Lab 6). Process model: Incremental.

## Features

| Module | What it does |
|---|---|
| Auth | Login with roll number and password. Two roles: student and meal manager. |
| Wallet | Recharge with bKash (sandbox) or by an offline request. Transfer money to a student of the same hall. Low-balance and recharge notifications (bell). |
| Meal tokens | Buy tomorrow's lunch, dinner or both. Buy a guest coupon (max 10 per day per hall). Sales stop at 11:00 PM (Asia/Dhaka). |
| Transaction history | Filter your transactions by type, status and date range. |
| Manager panel | Approve or reject offline recharges. Change the meal rate, guest rate, cutoff time and guest limit. See tomorrow's meal counts. |

Money is stored in whole poisha (Tk 40 = 4000), never as decimals.

## Screenshots

**Login.** Sign in with roll and password.

![Login page](docs/screenshots/login.jpg)

**Student wallet.** Balance, recharge and transfer.

![Student wallet](docs/screenshots/student-wallet.jpg)

**Buy token.** Buy a meal token or a guest coupon for tomorrow.

![Buy token page](docs/screenshots/buy-token.jpg)

**Transaction history.** Filter and sort past transactions.

![Transaction history](docs/screenshots/history.jpg)

**Notification bell.** In-app notifications for recharge and transfers.

![Notification bell](docs/screenshots/bell-notification.jpg)

**Manager dashboard.** Meal counts for tomorrow.

![Manager dashboard](docs/screenshots/manager-dashboard.jpg)

**Manager requests.** Approve or reject offline recharges.

![Manager recharge requests](docs/screenshots/manager-requests.jpg)

**Manager settings.** Meal rate, guest rate, cutoff time and guest limit.

![Manager settings](docs/screenshots/manager-settings.jpg)

## Run the app (Docker)

You need Docker Desktop. Node.js is needed only for the migrate and seed step.

```powershell
# 1. Make your own .env from the example
Copy-Item .env.example .env
```

Open `.env` and set `AUTH_SECRET` to any long random text (for example, run `npx auth secret`).

If port 5432 is blocked on your PC (Windows can reserve some port ranges), change `DB_PORT`
(for example `DB_PORT=15432`) and use the same port in `DATABASE_URL`.

```powershell
# 2. Build and start the database and the app
docker compose up --build -d

# 3. Create the tables and the demo data (runs on your PC, talks to the db container)
npm ci
npx prisma migrate deploy
npx prisma db seed
```

Open http://localhost:3000.

```powershell
# Stop (keep the data)
docker compose down

# Stop and delete the database volume
docker compose down -v
```

To work on the code: `docker compose up -d db`, then `npm run dev`.

## Demo logins

Demo accounts only. The password is the same for all of them: `demo1234`. Never use it for real users.

| Role | Roll | Hall |
|---|---|---|
| Manager | `9000001` | Chatro Hall-01 |
| Student | `2203001` | Chatro Hall-01 |
| Student | `2203002` | Chatro Hall-01 |
| Student | `2203003` | Chatro Hall-01 |
| Student | `2203004` | Chatro Hall-02 |

## Tests

```powershell
npm test                 # unit tests (Vitest)
npm run test:coverage    # unit tests + coverage summary
npm run test:e2e         # Selenium tests (headless Chrome)
```

The Selenium tests need the app running: `docker compose up -d --build`, then migrate and seed
(see above). They open `http://localhost:3000` and use the demo accounts.
To avoid the 11:00 PM cutoff, set `E2E_FIXED_NOW` for the app container,
for example `$env:E2E_FIXED_NOW="2026-11-28T12:00:00+06:00"; docker compose up -d --build`.

The unit tests were written first (TDD): in the git history each `test:` commit comes before its `feat:` commit.
Database, bKash, SMS and the clock are replaced with mocks.

### Coverage

Measured with `@vitest/coverage-v8` on `src/lib/services/**` and `src/lib/patterns/**`.
25 test files, 118 tests, all passing.

| File | Statements | Branches | Functions | Lines |
|---|---|---|---|---|
| **All files** | **95.72%** | **91.37%** | **95.45%** | **98.64%** |
| patterns/events/event-bus.ts | 90% | 80% | 75% | 90% |
| patterns/payment/bkash-adapter.ts | 100% | 83.33% | 100% | 100% |
| patterns/payment/bkash-client.ts | 50% | 100% | 33.33% | 50% |
| patterns/token-seller/token-seller.ts | 92% | 83.33% | 100% | 100% |
| services/auth-service.ts | 88.88% | 75% | 100% | 100% |
| services/wallet-service.ts | 95% | 88.63% | 100% | 100% |

Only files below 100% in any column are listed. All other files are at 100%.
`bkash-client.ts` is the fake bKash client; the tests mock it.

```
Statements   : 95.72% ( 224/234 )
Branches     : 91.37% ( 106/116 )
Functions    : 95.45% ( 63/66 )
Lines        : 98.64% ( 218/221 )
```

## Design patterns

| Pattern | GoF category | Roles and classes | Files |
|---|---|---|---|
| Factory Method | Creational | Creator `TokenSeller` · ConcreteCreators `RegularTokenSeller`, `GuestCouponSeller` · Product `MealToken` · ConcreteProducts `RegularToken`, `GuestCoupon` | `src/lib/patterns/token-seller/` |
| Adapter | Structural | Target `PaymentGateway` · Adapter `BkashAdapter` (also `OfflineGateway`) · Adaptee `BkashClient` · Client `WalletService` | `src/lib/patterns/payment/` |
| Observer | Behavioral | Subject `EventBus` · Observer `Listener` · ConcreteObservers `InAppNotifier`, `SmsNotifier` | `src/lib/patterns/events/` |

- **Factory Method:** a new token type is one new seller class and one new product class.
- **Adapter:** the wallet only knows `PaymentGateway`. A new payment method is one new adapter.
- **Observer:** services only publish events (`RechargeApproved`, `RechargeRejected`, `MoneyReceived`, `LowBalance`). A new channel is one new listener.

## Diagrams

The draw.io file has the mock-up, the use case diagram and the UML class diagram:
`docs/diagrams/DiningDesk.drawio`

[Open the diagrams in the browser (view only)](https://app.diagrams.net/?lightbox=1#Uhttps%3A%2F%2Fraw.githubusercontent.com%2FKafi2611%2Fdining-desk%2Fmain%2Fdocs%2Fdiagrams%2FDiningDesk.drawio)

## Docker

- `Dockerfile`: three stages on `node:22-alpine` (install, build, run). Next.js uses `output: "standalone"`, so the final image is small and runs as a non-root user.
- `docker-compose.yml`: `db` is `postgres:17-alpine` with a named volume and a healthcheck. `app` is built from the Dockerfile and starts only after the db is healthy.
- GitHub Actions uses the same compose file: it builds, starts, migrates, seeds, runs Selenium, then runs `docker compose down -v`.

## Project structure

```
dining-desk/
├─ docs/               diagrams/ · module-notes.md · merge-conflict.md · learning-log.md
├─ prisma/             schema.prisma · migrations/ · seed.ts
├─ src/
│  ├─ app/             pages: login, student/*, manager/*
│  ├─ components/
│  └─ lib/
│     ├─ patterns/     token-seller/ · payment/ · events/
│     ├─ services/     wallet, token, history, manager, auth (business rules)
│     ├─ repositories/ database access behind interfaces (mockable)
│     ├─ actions/      server actions (check role, validate, call a service)
│     └─ validators/   Zod schemas
├─ tests/              unit/ (Vitest) · e2e/ (Selenium)
├─ Dockerfile · docker-compose.yml · .dockerignore
├─ .github/workflows/ci.yml
└─ README.md
```

## Stack

Next.js (App Router) · TypeScript · Tailwind + shadcn/ui · Prisma + PostgreSQL 17 · Auth.js · Zod ·
Vitest · Selenium WebDriver · Docker Compose · GitHub Actions · Node 22.
