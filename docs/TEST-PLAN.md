# Test Plan — Lux Limo Transportation (luxlimotrans.com)

## 1. Objective
Verify that customers can find a vehicle, get a correct price and reach a booking on desktop and mobile, and that the site's public pages, data and basic security are reliable. Catch regressions automatically whenever the site changes.

## 2. Scope

| In scope | Out of scope (and why) |
|---|---|
| Homepage, header menu, booking widget | Payment — the site has no online payment gateway |
| 4-step booking wizard (service → vehicle → trip → passenger) | Submitting real reservations — would create live bookings and emails |
| Fare rules: hourly rate × hours, minimums, extras | Login / sign-up submission — forms are behind a slider puzzle (anti-bot); needs a staging site with the puzzle disabled |
| Fleet pages and vehicle data consistency | Load / performance testing |
| Navigation, links, images, 404 handling | Admin back office |
| Responsive layout (phone, tablet, laptop) | |
| SEO and accessibility basics | |
| Security basics: HTTPS, headers, CSRF, auth redirects | |

## 3. Approach

| Level | What | Tag | When it runs |
|---|---|---|---|
| Smoke | 6 fast health checks of the most-used paths | `@smoke` | Every push, PR and daily (GitHub Actions) |
| Regression | Navigation, validation, links, responsive, fleet data, SEO/a11y, security | `@regression` | Nightly workflow (known-bug checks excluded) |
| End-to-end | Full booking journeys up to the passenger form | `@e2e` | On demand / before releases |
| Known defects | Tests that track open bugs and fail until fixed | `@bug` | On demand: `npm run test:bugs` |
| Exploratory | Manual sessions; findings logged in `docs/BUGS-FOUND.md` | — | After each site release |

**Design rules:** Page Object Model; explicit waits only (no sleeps); fresh browser per test; reference data (rates, capacities, routes) kept in `src/data/testData.ts`; tests never press *Confirm reservation*.

## 4. Environments

| Item | Value |
|---|---|
| Site under test | https://luxlimotrans.com (production — read-only tests) |
| Browsers | Chrome (primary), Firefox, Edge |
| Devices | Desktop 1440×900; Chrome mobile emulation (iPhone 12 Pro); exact 375 / 768 / 1366 widths via DevTools |
| CI | GitHub Actions (Ubuntu), Jenkins pipeline |

## 5. Entry and exit criteria

**Entry:** site reachable; smoke suite green.
**Exit for a release:** smoke 100 % pass; regression pass except tracked `@bug` tests; no new Critical or High defects; every new defect logged with steps and evidence.

## 6. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Live site markup changes without notice | Selectors live only in page objects; failures include screenshot + URL. Already caught 2 markup changes on 2026-12-06. |
| Third-party address search (TomTom) slow or flaky | Explicit waits up to 15 s; one CI retry in the nightly run |
| Testing on production | No submissions; `ALLOW_SUBMIT=false` by default; `@submit` tests reserved for staging |
| Anti-bot puzzle blocks form tests | Request a staging environment with a test-mode bypass |

## 7. Deliverables
- Automated suites (`test/`) — 56 tests
- HTML report with screenshots, JUnit XML for CI (`reports/`)
- Defect log: [`docs/BUGS-FOUND.md`](BUGS-FOUND.md)
- This plan and the [changelog](../CHANGELOG.md)
