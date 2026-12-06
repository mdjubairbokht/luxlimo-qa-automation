# Lux Limo Transportation — QA Automation (Selenium + TypeScript)

End-to-end UI automation for https://luxlimotrans.com using **Selenium WebDriver 4**, **TypeScript**, **Mocha + Chai**, the **Page Object Model**, and CI on **GitHub Actions** and **Jenkins**.

## Quick start (Windows, macOS or Linux)

Requirements: Node.js 20+ and Google Chrome (Firefox/Edge optional). No driver download is needed — Selenium Manager fetches the right chromedriver/geckodriver/msedgedriver automatically.

```bash
npm install
copy .env.example .env      # macOS/Linux: cp .env.example .env
npm run test:smoke          # headless Chrome
npm run test:headed         # watch the browser
```

The HTML report opens from `reports/html/luxlimo-report.html`. Failed tests embed a screenshot and the URL at failure; PNGs are also saved in `reports/screenshots/`.

> **Windows: "running scripts is disabled on this system"?** PowerShell is blocking `npm.ps1`. Run once in PowerShell:
> `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned` — or use `npm.cmd …`, or switch the terminal to Command Prompt. The VS Code tasks in this project already use Command Prompt on Windows.

## Working in VS Code

1. **File → Open Folder…** → `luxlimo-qa-automation`. Accept the prompt to install the recommended extensions (Mocha Test Explorer, GitHub Actions, DotENV, Prettier, EditorConfig).
2. **Terminal → Run Task → Install dependencies** (once), and copy `.env.example` to `.env`.
3. Run tests any of these ways:
   - **Testing sidebar** (flask icon): every test appears; click ▶ to run or 🐞 to debug one test. A real Chrome window opens.
   - **Run and Debug** (Ctrl+Shift+D): *Smoke tests (watch browser)*, *Current test file*, *All tests (headless, HTML report)*, *Smoke tests on mobile size*. Breakpoints in `.ts` files work.
   - **Terminal → Run Task**: Smoke tests (headless / watch browser / mobile), All tests + CI reports, Type-check, Open HTML report.
   - **Terminal**: `npm run test:smoke`.

## Commands

| Command | What it does |
|---|---|
| `npm run test:smoke` | `@smoke` tests (fast health check, ~1 min) |
| `npm run test:regression` | `@regression` tests |
| `npm run test:e2e` | `@e2e` customer journeys |
| `npm test` | Everything |
| `npm run test:headed` | Smoke with a visible browser |
| `npm run test:firefox` / `test:edge` | Smoke on another browser |
| `npm run test:mobile` | Smoke with Chrome mobile emulation (390×844) |
| `npm run test:ci` | All tests with console + HTML + JUnit XML reports |
| `npm run build` | TypeScript type-check |

Run one file: `npx mocha test/smoke/homepage.smoke.spec.ts`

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
| `TEST_USER_EMAIL` / `TEST_USER_PASSWORD` | — | For login / my-bookings tests |

## Architecture

```
src/
  config/env.ts          run configuration (env vars → typed config)
  core/DriverFactory.ts  builds Chrome/Firefox/Edge, headless, mobile, Grid
  core/session.ts        current WebDriver for the running test
  core/hooks.ts          fresh browser per test, screenshot + URL on failure
  pages/BasePage.ts      navigation, explicit waits, safe click/type, preloader wait
  pages/HomePage.ts      header menu, booking widget
  pages/BookingPage.ts   4-step booking wizard (Service → Vehicle → Trip → Passenger)
  data/testData.ts       vehicles, rates, capacities, routes, page list
  utils/logger.ts        timestamped logs
test/
  smoke/                 @smoke specs (first working tests)
.vscode/                   VS Code: recommended extensions, test explorer, debug configs, tasks
.github/workflows/e2e.yml  GitHub Actions: desktop + mobile matrix, nightly, manual inputs
Jenkinsfile                Jenkins pipeline: parameters, nightly cron, JUnit + HTML report
```

Principles: tests describe *what* (page objects hide *how*); explicit waits only (no sleeps); one browser per test for isolation; tags (`@smoke`, `@regression`, `@e2e`, `@submit`) select suites.

## First working tests

| ID | Test |
|---|---|
| TC-SMK-01 | Homepage loads with the Lux Limo title and logo |
| TC-SMK-02 | All 8 main menu items are shown (Home … Sign in) |
| TC-SMK-03 | Booking widget shows pickup, drop-off, date, time, One way / By the hour, View options |
| TC-SMK-04 | Reserve Now opens the booking wizard at step 1 with all 8 services |
| TC-SMK-05 | Choosing One-Way Transfer moves to the Vehicle step |
| TC-SMK-06 | Vehicle step blocks Continue until a vehicle is chosen |

## Put the project on GitHub

**Easiest — from VS Code:** Source Control (Ctrl+Shift+G) → **Publish to GitHub** → sign in → choose *private* or *public*. VS Code creates the repository, commits every file, and pushes. `.gitignore` keeps out `node_modules`, `reports` and your `.env` (which can hold passwords).

**Or from a terminal** (create an empty repository on github.com first, without a README):

```bash
git init -b main
git add .
git commit -m "Lux Limo QA automation: Selenium + TypeScript framework, smoke tests, CI"
git remote add origin https://github.com/<your-username>/luxlimo-qa-automation.git
git push -u origin main
```

After the first push, GitHub → **Actions** shows the *Lux Limo QA (Selenium)* workflow running the smoke tests on desktop and mobile. For login tests later, add `TEST_USER_EMAIL` and `TEST_USER_PASSWORD` under **Settings → Secrets and variables → Actions**.

## CI/CD

**GitHub Actions** (`.github/workflows/e2e.yml`): runs on push, pull requests, nightly at 10:17 UTC, and on demand (Actions → *Lux Limo QA* → *Run workflow* → choose suite, browser, URL). Desktop and mobile run in parallel. Results appear as a check; reports and screenshots are downloadable artifacts. Add `TEST_USER_EMAIL` / `TEST_USER_PASSWORD` as repository secrets when login tests are added.

**Jenkins** (`Jenkinsfile`): create a *Pipeline* job from SCM. Needs the NodeJS plugin (tool named `node22`), JUnit and HTML Publisher plugins, and a browser on the agent (or a Grid URL). Build with Parameters lets you pick suite, browser, device and URL. The HTML report appears as *Lux Limo QA Report* on each build.

## Notes

- The site shows a full-screen limo loader for ~1.4 s; `BasePage.waitForPageReady()` waits for it.
- Forms use a slider puzzle (anti-bot). Automated submission is intentionally not attempted on production; run `@submit` tests only on a staging site with the puzzle disabled for test accounts.
- Selectors were verified against the live site on 2026-12-03. If the developers change markup, update the page objects only.
