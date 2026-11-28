# Module Notes

One section per PR. Fill in after each PR is done.

## Template

- **PR / branch:**
- **What was built:**
- **Main files:**
- **Pattern (if any):**
- **Tests:**
- **What to say in the viva:**

## PR 1: chore/project-setup

- **PR / branch:** PR 1, `chore/project-setup`
- **What was built:** Next.js app, Prisma with `Hall` and `Settings`, Docker setup, Vitest, CI.
- **Main files:** `Dockerfile`, `docker-compose.yml`, `prisma/schema.prisma`, `prisma/seed.ts`, `vitest.config.mts`, `.github/workflows/ci.yml`
- **Pattern (if any):** none
- **Tests:** one placeholder test, so CI is green from day 1.
- **What to say in the viva:** Docker runs the database and the app. CI runs lint, tests and a Docker build on every PR.

## PR 2: feature/auth

- **PR / branch:** PR 2, `feature/auth` (FR1, FR2)
- **What was built:** `User` model, login with roll + password (bcrypt), `/login`, empty `/student` and `/manager` dashboards. Each role is sent away from the other role's pages. Seed has 1 manager + 4 students (demo password `demo1234`).
- **Main files:** `src/lib/services/auth-service.ts`, `src/lib/services/authorization.ts`, `src/auth.ts`, `src/lib/auth-guard.ts`, `src/app/login/`, `src/app/student/layout.tsx`, `src/app/manager/layout.tsx`, `prisma/seed.ts`
- **Pattern (if any):** none
- **Tests:** `tests/unit/auth-service.test.ts` (right password OK, wrong password refused) and `tests/unit/authorization.test.ts` (student blocked from manager action). Each rule has a `test:` commit before its `feat:` commit.
- **What to say in the viva:** Rules are in `AuthService` and `assertRole`, not in the page. The repository and the password checker are passed in, so tests use mocks. The role layouts call `assertRole` and redirect.

## PR 3: feature/wallet

- **PR / branch:** PR 3, `feature/wallet` (FR3, FR4 service part, FR5, FR12)
- **What was built:** `Wallet`, `Transaction`, `RechargeRequest`, `Notification` models. Every student gets a wallet in the seed (demo Tk 1000). `WalletService`: online recharge (min Tk 500), 1 offline request per day, approve / reject, transfer to the same hall with a password check. Student page with balance and 3 forms, and a bell in the layout. The manager screen for approve / reject comes later.
- **Main files:** `src/lib/services/wallet-service.ts`, `src/lib/patterns/payment/*`, `src/lib/patterns/events/*`, `src/lib/repositories/prisma-wallet-repository.ts`, `src/lib/container.ts`, `src/lib/actions/wallet.ts`, `src/app/student/`, `src/components/notification-bell.tsx`
- **Pattern (if any):** Adapter (`BkashAdapter` wraps the fake `BkashClient`; `OfflineGateway`; client is `WalletService`). Observer (`EventBus` is the subject; `InAppNotifier` and `SmsNotifier` are the observers).
- **Tests:** `bkash-adapter`, `offline-gateway`, `event-bus`, `in-app-notifier`, `sms-notifier`, `dhaka-time`, `wallet-recharge`, `wallet-offline`, `wallet-decision`, `wallet-transfer` in `tests/unit/`. 44 tests pass in total. Mocks: repository, gateway, hasher, event bus (`vi.fn()`), clock (`vi.setSystemTime`). Each rule has a `test:` commit before its `feat:` commit.
- **What to say in the viva:** `WalletService` only knows `PaymentGateway`, never bKash, so a new payment method is one new adapter class. Services only publish events, so a new channel is one new listener. A transfer runs in one `prisma.$transaction`; the test shows the debit is undone if the credit fails. The debit uses `balance >= amount` in the database, so the balance cannot go below 0.

## PR 4: feature/meal-tokens

- **PR / branch:** PR 4, `feature/meal-tokens` (FR6, FR7, FR8)
- **What was built:** `MealToken` model (added at the end of `schema.prisma`). Students buy tomorrow's Lunch / Dinner / Both token or a guest coupon on `/student/buy-token`. Rules: sale stops at the cutoff (23:00 Dhaka), date must be tomorrow, balance must cover the price, 1 regular token and 1 guest coupon per student per date, guest coupons max 10 per day per hall. The price is taken from the wallet in one database transaction. `LowBalance` is published when the balance falls below Tk 80.
- **Main files:** `src/lib/patterns/token-seller/*`, `src/lib/services/token-service.ts`, `src/lib/repositories/prisma-token-repository.ts`, `src/lib/actions/tokens.ts`, `src/app/student/buy-token/`
- **Pattern (if any):** Factory Method. Creator = `TokenSeller` (shared `sell()`, hook `checkExtraRules()`, abstract `createToken()`). ConcreteCreators = `RegularTokenSeller`, `GuestCouponSeller`. Product = `MealToken`. ConcreteProducts = `RegularToken`, `GuestCoupon`.
- **Tests:** `meal-token`, `token-seller`, `token-cutoff`, `token-date`, `token-balance`, `token-duplicate`, `guest-coupon-limit`, `token-service` in `tests/unit/`. Clock: `vi.setSystemTime` at 22:59 and 23:00 Dhaka. Mocks: repository, settings, event bus (`vi.fn()`). Each rule has a `test:` commit before its `feat:` commit.
- **What to say in the viva:** A new token type is 1 new seller + 1 new product class, no edits to old code (a test proves it). I rejected a `switch(type)` factory because every new type would edit the switch. `GuestCouponSeller` overrides only the hook for the hall limit. The debit and the saved token are in one transaction, so a failure undoes both.

## PR 5: feature/transaction-history

- **PR / branch:** PR 5, `feature/transaction-history` (FR9)
- **What was built:** `HistoryService.list` filters wallet transactions by type, status and date range (Asia/Dhaka days). A wrong range (from after to) is refused. Newest first. Student page `/student/history` with 3 filters (type, status, from/to date). Schema: an index on `Transaction(walletId, createdAt)` and a `HistorySort` enum added at the END of `schema.prisma`.
- **Main files:** `src/lib/services/history-service.ts`, `src/lib/repositories/history-repository.ts`, `src/lib/repositories/prisma-history-repository.ts`, `src/lib/validators/history.ts`, `src/app/student/history/page.tsx`
- **Pattern (if any):** none
- **Tests:** `tests/unit/history-filter.test.ts` (type, status, Dhaka date range, only from / only to, wrong range, newest first). The `test:` commits come before the `feat:` commits.
- **What to say in the viva:** The service turns the dates into Dhaka day boundaries and passes a query to the repository, so tests use a mock. The page only reads the filters, validates them with Zod and calls the service. The schema change at the end of the file is the one that conflicts with PR 4. See `docs/merge-conflict.md`.

## PR 6: feature/manager-panel

- **PR / branch:** PR 6, `feature/manager-panel` (FR10, FR11, manager side of FR4)
- **What was built:** Manager dashboard shows tomorrow's lunch, dinner and guest count (a "Both" token counts for lunch and dinner; guest coupons are counted on their own). `/manager/settings` changes meal rate, guest rate, cutoff time and guest limit. `/manager/requests` lists pending offline recharge requests with Approve / Reject. Those buttons call `WalletService.approveOffline` / `rejectOffline`, which publish the Observer events, so the student gets a bell notification.
- **Main files:** `src/lib/services/manager-service.ts`, `src/lib/services/settings-errors.ts`, `src/lib/repositories/prisma-meal-count-repository.ts`, `src/lib/repositories/prisma-pending-request-repository.ts`, `src/lib/actions/manager.ts`, `src/lib/validators/manager.ts`, `src/app/manager/`
- **Pattern (if any):** none (Observer is reused through `WalletService`)
- **Tests:** `tests/unit/manager-count.test.ts` (sums Lunch / Dinner / Both / guests, zeros, Dhaka "tomorrow" at 00:30 Dhaka) and `tests/unit/manager-settings.test.ts` (rates above 0, cutoff HH:MM, guest limit at least 1; nothing saved when invalid). Mocks: `vi.fn()` repositories, `vi.setSystemTime`. Each rule has a `test:` commit before its `feat:` commit.
- **What to say in the viva:** `ManagerService` gets its repositories through the constructor, so tests use mocks. The settings rules are checked in the service before saving, so a bad value never reaches the database. The server actions only check the MANAGER role, parse the form with Zod and call the service. Approve / reject reuse the wallet service, so the money change and the notification are not written twice.

## PR 7: test/selenium-e2e

- **PR / branch:** PR 7, `test/selenium-e2e` (browser tests for FR4, FR6, FR12; CI from CLAUDE.md §7)
- **What was built:** 2 Selenium flows in headless Chrome. Flow 1: student logs in, buys tomorrow's lunch, balance drops by Tk 40. Flow 2: student sends an offline recharge, manager approves, student's balance goes up by Tk 500 and the bell count goes up by 1. A small clock helper `now()` returns the real time, but if `E2E_FIXED_NOW` is set it returns that time, so the 11:00 PM cutoff cannot break the test. CI now starts Docker, migrates, seeds, runs Selenium, then runs `docker compose down -v`.
- **Main files:** `tests/e2e/helpers.ts`, `tests/e2e/buy-token.test.ts`, `tests/e2e/offline-recharge.test.ts`, `vitest.e2e.config.mts`, `src/lib/services/clock.ts`, `.github/workflows/ci.yml`, `docker-compose.yml`
- **Pattern (if any):** none
- **Tests:** `tests/unit/clock.test.ts` (real time, fixed time, bad value falls back). The `test:` commit comes before the `feat:` commit. The 2 Selenium flows use `data-testid` selectors only. Run them with `npm run test:e2e` while `docker compose up -d` is running.
- **What to say in the viva:** The clock helper is the only place that reads the time, and the fixed value is set only in the e2e run and in CI, never in normal runs. Selenium tests the real app in the real Docker container with a real database. Each test first resets its own demo student, so it can run again and again. In CI the `AUTH_SECRET` is a random value made on the runner, so no secret is committed.

## PR 8: docs/readme

- **PR / branch:** PR 8, `docs/readme` (README, coverage, final docs)
- **What was built:** The README: what DiningDesk is, features, screenshot placeholders, how to run with Docker, demo logins, how to run unit tests, coverage and Selenium, the 3 patterns table, the diagram link, a Docker section and the project structure. The coverage summary is pasted into it. The learning log is filled in. The module notes are in order, PR 1 to PR 8.
- **Main files:** `README.md`, `docs/learning-log.md`, `docs/module-notes.md`
- **Pattern (if any):** none
- **Tests:** no new code. `npm run test:coverage` ran: 25 files, 118 tests passing, 95.72% statements, 91.37% branches, 95.45% functions, 98.64% lines.
- **What to say in the viva:** Anyone can start the app with `docker compose up --build`, then migrate and seed. The README lists the demo logins (demo only). The coverage covers only the services and the patterns, where the business rules live. I checked the class names in the draw.io file against the code and listed the small differences.
