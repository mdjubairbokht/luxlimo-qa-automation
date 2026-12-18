# Changelog

All notable changes to this project. Format based on [Keep a Changelog](https://keepachangelog.com/), versions follow [SemVer](https://semver.org/).

## [1.2.0] — 2026-12-18
### Added
- Nightly **regression workflow** (`.github/workflows/regression.yml`) that runs `@regression` on desktop and mobile, excluding known-bug checks, with HTML/JUnit reports as artifacts.
- `docs/TEST-PLAN.md` — scope, approach, environments, entry/exit criteria and risks.
- `docs/BUGS-FOUND.md` — the 38 defects found on the live site, with severity, status and the automated test that covers each.
- GitHub **bug report template** for logging new defects consistently.
- MIT `LICENSE` and this changelog.

## [1.1.0] — 2026-12-06
### Added
- Links & images suite: internal link status across all public pages, broken images, WhatsApp/contact phone consistency, tap-to-call/email links.
- Responsive suite: no sideways scrolling at phone (375), tablet (768) and laptop (1366) sizes on 8 pages; mobile hamburger navigation.
- Fleet data suite: vehicle list, names and passenger capacity compared across the fleet list, detail pages and booking wizard.
- SEO & accessibility suite: `lang`, viewport, title, meta description, single `<h1>`, image alt text, canonical/Open Graph, form labels.
- E2E booking journeys: one-way with address search, calendar and time picker; hourly pricing (rate × hours, 2-hour minimum); extras; draft save/restore and Clear form.
- Regression suites: navigation (11 pages, 404 page, auth redirect), booking validation, security headers / HTTPS redirect / CSRF.
- `@bug` tag and `npm run test:bugs` for tests that track open defects.
- `SiteAudit` page object (in-browser fetch + DOM parsing for fast site-wide checks) and exact viewport emulation via Chrome DevTools.
### Changed
- Homepage selectors updated after the site changed its address fields to `<textarea>` and moved the trip tabs out of the form.

## [1.0.0] — 2026-12-03
### Added
- Selenium WebDriver 4 + TypeScript + Mocha/Chai framework with Page Object Model.
- Driver factory: Chrome, Firefox, Edge; headless; Chrome mobile emulation; Selenium Grid.
- Fresh browser per test; screenshot + URL embedded in the HTML report on failure.
- Six smoke tests (homepage, menu, booking widget, booking wizard).
- GitHub Actions (desktop + mobile matrix, nightly, manual inputs) and Jenkins pipeline.
- VS Code launch configs, tasks and Mocha Test Explorer settings.
