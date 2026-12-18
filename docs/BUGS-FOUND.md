# Bugs found on luxlimotrans.com

Defects found through exploratory testing (Nov–Dec 2026) and the automated suites in this repo. All testing was done on the live site without submitting bookings, except one manual reservation made by the tester to check the confirmation email.

**38 defects logged (+1 info) · 3 Critical · 5 High · 19 Medium · 11 Low**
**Status after re-tests (Dec 3 – Dec 6): 11 fixed · 3 partly fixed · 18 open · 6 awaiting a logged-in or test-booking re-check**

Legend: ✅ fixed · ⚠️ partly fixed · ❌ open · ⏳ needs login or a test booking to re-check

## Critical and High

| ID | Severity | Area | Finding | Status | Automated test |
|---|---|---|---|---|---|
| BUG-15 | Critical | Customer account | After login the customer lands on an unbranded placeholder dashboard with no profile, bookings or ride history | ⏳ | — |
| BUG-16 | Critical | Logout / navigation | Logout didn't work properly and there was no way back to the site from the dashboard | ⏳ | — |
| BUG-18 | Critical | Booking confirmation | Confirmation email showed **Total: $0.00** for an hourly booking | ⏳ | — |
| BUG-01 | High | Hourly booking | No number-of-hours field; hourly totals showed $0. Wizard now has hours, but fleet "Reserve" links don't pre-select the vehicle | ⚠️ | TC-E2E-02 |
| BUG-02 | High | Fare calculation | Hourly quotes ignored rate × hours | ✅ | TC-E2E-02 |
| BUG-03 | High | Past dates | Server accepted and priced dates in the past | ✅ | TC-VAL-03 (UI) |
| BUG-17 | High | Booking ↔ account | Customers couldn't see, change or cancel their bookings | ⏳ | — |
| BUG-35 | High | Fleet data | Passenger capacity differs between booking and fleet detail pages for 5 vehicles (e.g. Executive Sprinter 13 vs 10, Mini Coach 32 vs 25) | ❌ | TC-FLT-03…12 `@bug` |

## Medium

| ID | Area | Finding | Status | Automated test |
|---|---|---|---|---|
| BUG-04 | Capacity | Server didn't validate passenger/luggage capacity | ✅ | TC-VAL-04 (UI) |
| BUG-05 | Capacity | 4 vehicles have no luggage limit ("holds up to 99 bags") | ❌ | — |
| BUG-06 | Broken link | Footer "Careers" link returns 404 | ❌ | TC-LNK-01 `@bug` |
| BUG-07 | Security | Security headers were missing; server version still disclosed | ⚠️ | TC-SEC-02 |
| BUG-10 | API validation | Unknown vehicle slugs were accepted and priced | ✅ | — |
| BUG-11 | Bot protection | No CAPTCHA/honeypot on login and sign-up | ✅ | — |
| BUG-12 | Sign-up | No password rules or show/hide toggle | ✅ | — |
| BUG-13 | Sign-up | Wrong logo variant on the dark background | ✅ | — |
| BUG-14 | Sign-up | Single "Name" field instead of first and last name | ✅ | — |
| BUG-19 | Email | Logo missing from the confirmation email | ⏳ | — |
| BUG-20 | Email | Email mixes "reservation" and "quote"; missing hours, contact, cancel link | ⏳ | — |
| BUG-21 | UI | Booking field text much smaller than competitors (10–11 px labels) | ✅ | — |
| BUG-22 | UI | Vehicle result cards: small details, missing features, passenger counts removed | ⚠️ | — |
| BUG-23 | Address search | Autocomplete not limited to the service area ("JFK Airport" resolved to Argentina) | ❌ | — |
| BUG-24 | Pricing | First Class Luxury SUV cheaper than Executive SUV despite higher hourly rate | ❌ | — |
| BUG-25 | Validation | Phone pattern is an invalid regex, so any text is accepted | ❌ | — |
| BUG-29 | Accessibility | White text on blue buttons fails contrast (3.7:1 < 4.5:1) | ❌ | — |
| BUG-30 | Accessibility | Visible labels not linked to inputs (address, date, time, name, email) | ❌ | TC-A11Y-01 `@bug` |
| BUG-36 | Fleet data | Same vehicle has different names on /fleet and in booking ("Sedan Limousine" vs "Stretch Limousines") | ❌ | TC-FLT-02 `@bug` |

## Low

| ID | Area | Finding | Status | Automated test |
|---|---|---|---|---|
| BUG-08 | SEO | `/sitemap.xml` returned 404 | ✅ | — |
| BUG-26 | Security / maps | CSP blocks map `blob:` requests | ❌ | — |
| BUG-27 | Content | A service card shows a raw slug as its subtitle | ❌ | — |
| BUG-28 | Mobile | Login inputs under 16 px cause iPhone zoom on tap | ❌ | — |
| BUG-31 | UI | Text 9.6–11.2 px; 8×8 px slider dots | ❌ | — |
| BUG-32 | Accessibility | Default 1 px focus outline only; no skip link | ❌ | — |
| BUG-33 | Accessibility | 2 gallery images missing alt text (all images have alt as of Dec 6) | ✅ | TC-SEO-04 |
| BUG-34 | Performance | Loading screen stays ~1.1 s after the page is ready | ❌ | — |
| BUG-37 | Fleet list | Mini Coach card says "32 Luggage" (it's 32 passengers) | ❌ | TC-FLT-11 `@bug` |
| BUG-38 | Contact / mobile | Phone and email not tappable (no `tel:` / `mailto:` links) | ❌ | TC-LNK-04 `@bug` |
| BUG-39 | SEO | No canonical URL or Open Graph tags on any page | ❌ | TC-SEO-05 `@bug` |

**Info:** BUG-09 — the site has no online payment; reservations are inquiries. Payment security can't be tested until a gateway is added.

## How to re-check open bugs

```bash
npm run test:bugs     # fails while a bug is open; passes once it's fixed
```

When a `@bug` test starts passing, the fix is confirmed: remove the `@bug` tag so it becomes a normal regression test.
