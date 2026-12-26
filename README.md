# Lux Limo Transportation — QA Automation (Selenium + TypeScript)

[![Lux Limo QA (Selenium)](https://github.com/mdjubairbokht/luxlimo-qa-automation/actions/workflows/e2e.yml/badge.svg)](https://github.com/mdjubairbokht/luxlimo-qa-automation/actions/workflows/e2e.yml)
[![Nightly regression](https://github.com/mdjubairbokht/luxlimo-qa-automation/actions/workflows/regression.yml/badge.svg)](https://github.com/mdjubairbokht/luxlimo-qa-automation/actions/workflows/regression.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Selenium](https://img.shields.io/badge/Selenium-4-43B02A?logo=selenium&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)

End-to-end UI automation for https://luxlimotrans.com using **Selenium WebDriver 4**, **TypeScript**, **Mocha + Chai**, the **Page Object Model**, and CI/CD on **GitHub Actions** and **Jenkins**.

**56 automated tests** across smoke, regression, end-to-end booking journeys, links, responsive layout, fleet data, SEO/accessibility and security checks — on desktop and mobile Chrome, with Firefox and Edge support.

## Highlights

- **38 real defects found** on the live site — 3 Critical, 5 High — including a $32050.00 total on booking confirmations and passenger capacities that differ between the fleet pages and the booking wizard. Full log: [docs/BUGS-FOUND.md](docs/BUGS-FOUND.md).
- **56 automated tests** in 8 suites, on desktop and mobile, with screenshots embedded in the HTML report on failure.
- **Caught live site changes the day they happened** (address fields → `<textarea>`, booking tabs moved) and was updated in the page objects only.
- **CI on every push + nightly regression** in GitHub Actions, plus a parameterised Jenkins pipeline.
- **Safe on production:** never submits a booking; known defects tracked with a `@bug` tag instead of breaking the build.

📄 [Test plan](docs/TEST-PLAN.md) · 🐞 [Bugs found](docs/BUGS-FOUND.md) · 📝 [Changelog](CHANGELOG.md)

## Quick start (Windows, macOS or Linux)

Requirements: [Node.js 20+](https://nodejs.org), [Git](https://git-scm.com) and Google Chrome (Firefox/Edge optional). No driver download is needed — Selenium Manager fetches the right driver automatically.

```bash
git clone https://github.com/mdjubairbokht/luxlimo-qa-automation.git
cd luxlimo-qa-automation
npm install
copy .env.example .env          # macOS/Linux: cp .env.example .env
```

Then run any suite:

```bash
npm run test:smoke              # 6 health checks, headless (~1 min)
npm run test:headed             # same smoke tests, watch the browser
npm run test:regression         # 46 tests: navigation, validation, security, links, layout, fleet, SEO
npm run test:e2e:headed         # 4 full booking journeys, watch the browser
npm run test:bugs               # only the tests that check known open bugs
npm run test:all                # all 56 tests
```

The HTML report is saved to `reports/html/luxlimo-report.html`. Failed tests embed a screenshot and the URL at failure; PNGs are also saved in `reports/screenshots/`.

> **Windows: "running scripts is disabled on this system"?** PowerShell is blocking `npm.ps1`. Run once in PowerShell:
> `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned` — or use `npm.cmd …`, or switch the terminal to Command Prompt.

## Test coverage

| Suite | ID | What it checks |
|---|---|---|
| **Smoke** `@smoke` | TC-SMK-01 | Homepage loads with the Lux Limo title and logo |
| | TC-SMK-02 | All 8 main menu items are shown (Home … Sign in) |
| | TC-SMK-03 | Booking widget shows pickup, drop-off, date, time, One way / By the hour, View options |
| | TC-SMK-04 | Reserve Now opens the booking wizard at step 1 with all 8 services |
| | TC-SMK-05 | Choosing One-Way Transfer moves to the Vehicle step |
| | TC-SMK-06 | Vehicle step blocks Continue until a vehicle is chosen |
| **E2E booking** `@e2e` | TC-E2E-01 | One-way JFK → Times Square, Executive Sedan: address search, date, time, fare calculated, reaches the passenger form |
| | TC-E2E-02 | Hourly service: no drop-off, 2-hour minimum, total = hourly rate × hours |
| | TC-E2E-03 | Adding an extra (Baby Seat, $30) raises the total; removing it restores it |
| | TC-E2E-04 | An unfinished booking survives a page reload; "Clear form" resets it |
| **Validation** `@regression` | TC-VAL-01 | Homepage widget flags empty pickup and drop-off |
| | TC-VAL-02 | Trip step won't continue with empty required fields |
| | TC-VAL-03 | Calendar disables every past date |
| | TC-VAL-04 | Passenger count can't exceed the vehicle's seats |
| **Navigation** `@regression` | TC-NAV-01…11 | All 11 public pages load with a proper title |
| | TC-NAV-20 | Unknown URLs show the branded "Page not found" page |
| | TC-NAV-21 | `/dashboard` redirects to sign-in when logged out |
| **Security** `@regression` | TC-SEC-01 | http:// redirects to https:// |
| | TC-SEC-02 | HSTS, X-Frame-Options, X-Content-Type-Options and CSP headers are sent |
| | TC-SEC-03 | Booking form carries a CSRF token |
| **Links & images** `@regression` | TC-LNK-01 | Every internal link on the public pages works (no 4xx/5xx) |
| | TC-LNK-02 | No broken images |
| | TC-LNK-03 | WhatsApp button uses the business phone shown on Contact |
| | TC-LNK-04 | Contact phone and email are tappable `tel:` / `mailto:` links |
| **Responsive** `@regression` | TC-RSP-01…03 | No sideways scrolling on 8 pages at phone, tablet and laptop sizes |
| | TC-RSP-04 | Phone: hamburger menu opens and navigates |
| **Fleet data** `@regression` | TC-FLT-01 | /fleet and the booking wizard list the same 10 vehicles |
| | TC-FLT-02 | Vehicle names match between /fleet and booking |
| | TC-FLT-03…12 | Each vehicle's passenger capacity matches across fleet list, detail page and booking |
| **SEO & a11y** `@regression` | TC-SEO-01…04 | `lang`, viewport, title, meta description, one `<h1>`, image alt text on every page |
| | TC-SEO-05 | Canonical URL and Open Graph tags |
| | TC-A11Y-01 | Every form field has a label screen readers can announce |

Tests tagged **`@bug`** check areas where a defect has been found on the live site. While the defect is open they fail on purpose, with a message saying exactly what's wrong — run them with `npm run test:bugs`. Pushes run only `@smoke` in CI, so open bugs don't turn the badge red.

**Booking tests never create a real reservation.** They stop at the passenger form and never press *Confirm reservation*.

## Working in VS Code

1. **File → Open Folder…** → `luxlimo-qa-automation`. Accept the prompt to install the recommended extensions (Mocha Test Explorer, GitHub Actions, DotENV, Prettier, EditorConfig).
2. **Terminal → Run Task → Install dependencies** (once), and copy `.env.example` to `.env`.
3. Run tests any of these ways:
   - **Testing sidebar** (flask icon): every test appears; click ▶ to run or 🐞 to debug one test.
   - **Run and Debug** (Ctrl+Shift+D): *Smoke tests (watch browser)*, *Current test file*, *All tests (headless, HTML report)*, *Smoke tests on mobile size*. Breakpoints in `.ts` files work.
   - **Terminal → Run Task**: Smoke tests (headless / watch browser / mobile), All tests + CI reports, Type-check, Open HTML report.
   - **Terminal**: any `npm run …` command below.

## Commands

| Command | What it does |
|---|---|
| `npm run test:smoke` | `@smoke` tests — fast health check |
| `npm run test:headed` | Smoke with a visible browser |
| `npm run test:regression` | `@regression` tests — navigation, validation, security |
| `npm run test:regression:headed` | Regression with a visible browser |
| `npm run test:e2e` | `@e2e` booking journeys |
| `npm run test:e2e:headed` | Booking journeys with a visible browser |
| `npm run test:all` / `npm test` | Everything |
| `npm run test:bugs` | Only `@bug` tests (known open defects) |
| `npm run test:firefox` / `test:edge` | Smoke on another browser |
| `npm run test:mobile` | Smoke with Chrome mobile emulation (iPhone 12 Pro) |
| `npm run test:ci` | All tests with console + HTML + JUnit XML reports |
| `npm run build` | TypeScript type-check |

Run one file: `npx mocha test/e2e/booking.e2e.spec.ts`

## Configuration (`.env` or CI variables)

| Variable | Default | Notes |
|---|---|---|
| `BASE_URL` | https://luxlimotrans.com | Point at staging when available |
| `BROWSER` | chrome | chrome, firefox, edge |
| `HEADLESS` | true | false to watch |
| `DEVICE` | desktop | mobile = Chrome mobile emulation |
| `SELENIUM_REMOTE_URL` | — | Selenium Grid / cloud hub URL |
| `EXPLICIT_WAIT_MS` | 15000 | Max wait per element |
| `RETRIES` | 0 | Mocha retries for flaky environments |
| `ALLOW_SUBMIT` | false | Tests tagged `@submit` create real bookings — staging only |
| `TEST_USER_EMAIL` / `TEST_USER_PASSWORD` | — | For future login / my-bookings tests |

## Architecture

```
src/
  config/env.ts          run configuration (env vars → typed config)
  core/DriverFactory.ts  builds Chrome/Firefox/Edge, headless, mobile, Grid
  core/session.ts        current WebDriver for the running test
  core/hooks.ts          fresh browser per test, screenshot + URL on failure
  pages/BasePage.ts      navigation, explicit waits, safe click/type, preloader wait
  pages/HomePage.ts      header menu, booking widget
  pages/BookingPage.ts   4-step booking wizard: service, vehicle, address search,
                         calendar, time picker, counters, fare summary, draft
  pages/GenericPage.ts   any page by path (load / 404 / redirect checks)
  pages/SiteAudit.ts     site-wide reads: link/image status, SEO, fleet & contact data
  utils/viewport.ts      exact phone/tablet/laptop sizes via Chrome DevTools
  data/testData.ts       vehicles, rates, capacities, routes, page list
  utils/logger.ts        timestamped logs
test/
  smoke/                 @smoke specs
  regression/            @regression specs: navigation, validation, security
  e2e/                   @e2e booking journeys
.vscode/                   VS Code: recommended extensions, test explorer, debug configs, tasks
.github/workflows/e2e.yml  GitHub Actions: desktop + mobile matrix, nightly, manual inputs
Jenkinsfile                Jenkins pipeline: parameters, nightly cron, JUnit + HTML report
```

Principles: tests describe *what* (page objects hide *how*); explicit waits only (no sleeps); one browser per test for isolation; tags (`@smoke`, `@regression`, `@e2e`, `@submit`) select suites; reference data lives in `testData.ts`, not in specs.

## CI/CD

**Nightly regression** (`.github/workflows/regression.yml`): every night on desktop and mobile Chrome, all `@regression` tests except `@bug` ones, one retry for network blips; reports downloadable from each run.

**GitHub Actions** (`.github/workflows/e2e.yml`): runs on push to `main`, pull requests, nightly at 10:17 UTC, and on demand (Actions → *Lux Limo QA* → *Run workflow* → choose suite, browser, URL). Desktop and mobile run in parallel. Results appear as a check; reports and screenshots are downloadable artifacts.

**Jenkins** (`Jenkinsfile`): create a *Pipeline* job from SCM. Needs the NodeJS plugin (tool named `node22`), JUnit and HTML Publisher plugins, and a browser on the agent (or a Grid URL). *Build with Parameters* lets you pick suite, browser, device and URL. The HTML report appears as *Lux Limo QA Report* on each build.

## Saving changes

```bash
git add .
git commit -m "Describe what changed"
git push
```

Never commit `.env` — it's ignored by `.gitignore`. Put passwords in **Settings → Secrets and variables → Actions** instead.

## Notes 

- The site shows a full-screen limo loader for ~1.4 s; `BasePage.waitForPageReady()` waits for it.
- Forms use a slider puzzle (anti-bot). Automated submission is intentionally not attempted on production; login/sign-up and `@submit` tests need a staging site with the puzzle disabled for test accounts.
- The framework already caught two live markup changes (address fields became `<textarea>`, trip tabs moved out of the form) — when the site changes, update the page objects only.
- Selectors last verified against the live site on 2026-12-06.

## License

[MIT](LICENSE)

## Author

[@mdjubairbokht](https://github.com/mdjubairbokht)
