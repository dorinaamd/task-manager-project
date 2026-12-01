# Lab 7 — Functional vs. Non-Functional Requirements & Four Browser Checks

**Author:** Alexandru Cucobco (`alexandru-cucobco` · `office.cucobco@gmail.com`)  
**Course:** Software Testing · ASEM · Lab 7  
**Pages Tested:**
1. **Swag Labs (SauceDemo):** `https://www.saucedemo.com` (account: `standard_user` / `secret_sauce`, plus `performance_glitch_user` timing check)
2. **Practice Software Testing — Toolshop v5.0:** `https://practicesoftwaretesting.com` (chosen second site, consistent with Lab 5 & Lab 8)

**Test Environment:** macOS · Google Chrome `158.0.8127.37` (Lighthouse CLI & DevTools emulation) · Mozilla Firefox `159.0` · Date: `2026-12-01`

---

## A · Technique check

Matching five real testing situations on `saucedemo.com` to the primary black-box test design technique based on the **shape of the problem**:

| # | Situation on `saucedemo.com` | Technique | Why (shape of the problem) |
| :---: | :--- | :--- | :--- |
| **1** | The checkout form has First name, Last name, and Postal code. You cannot try every possible text. | **Equivalence Partitioning (EP)** | **Too many possible input values:** partitioning each text field into a few representative valid and invalid classes (typical text, empty, whitespace-only, diacritics, digits/symbols) covers the input domain without exhaustive typing. |
| **2** | Checkout with an empty cart, with 1 product, and with all 6 products. | **Boundary Value Analysis (BVA)** | **Exact edges of a numeric range (0..6 items):** `0` is the invalid/empty lower edge, `1` is the minimum valid boundary, and `6` is the maximum catalog boundary where off-by-one or layout/total bugs cluster. |
| **3** | The login result depends on the account (`standard_user`, `locked_out_user`, …) and on whether the password is right, wrong, or empty. | **Decision Table** | **Multiple input conditions combining to determine the outcome:** the result (logged in, locked-out error, invalid credentials error, required-field error) depends on the *combination* of account state × password validity, which a truth table captures systematically without missing rules. |
| **4** | An order goes `Cart → Your information → Overview → Complete`, and each step has a way back. | **State Transition Testing** | **Ordered workflow with states, events, and back/invalid moves:** the system's behaviour depends on which checkout step the user is currently in and whether valid transitions (Continue/Back/Cancel) and forbidden transitions (jumping straight to Complete or re-submitting after Complete) behave safely. |
| **5** | `6 accounts × 3 browsers × 3 screen widths`. | **Pairwise Testing** | **Many independent configuration options multiplying together (`6 × 3 × 3 = 54` combinations):** pairwise reduces 54 full runs to ~18–20 tests while still guaranteeing every 2-way interaction (`account × browser`, `account × width`, `browser × width`) is executed at least once. |

---

## B · Requirements

### B.1 Sorting 8 Requirements — Functional vs. Non-Functional & Testability

| # | Requirement (`saucedemo.com`) | F / NF | NF Characteristic | Testable? | Reasoning |
| :---: | :--- | :---: | :--- | :---: | :--- |
| **1** | Username and password are both required to log in. | **F** | — | **Y** | Clear binary action/result: submit with empty username or empty password and verify login is rejected with a required-field error. |
| **2** | The shop should be fast. | **NF** | **Performance** | **N** | **Too vague to fail:** no metric (LCP, load time, API response), no threshold in seconds, and no device/network condition. |
| **3** | After a valid login, the product list is shown within 2 seconds. | **NF** | **Performance** | **Y** | Measurable quality threshold (`≤ 2.0 s`) on a concrete action (`valid login → product list visible`). Note: `performance_glitch_user` takes `5.03 s` and visibly fails this! |
| **4** | Removing a product from the cart removes only that product. | **F** | — | **Y** | Clear functional behaviour: add 2 distinct products, remove 1, assert the other remains in cart with badge `1`. |
| **5** | The shop should work well on phones. | **NF** | **Compatibility** *(+ Usability)* | **N** | **Too vague to fail:** "work well" and "phones" specify no viewport width (`375 px` / `320 px`), no OS/browser, and no observable pass condition. |
| **6** | A user can log in and add a product to the cart using only the keyboard. | **NF** | **Accessibility** | **Y** | Observable pass/fail: complete login and add-to-cart using only `Tab`, `Shift+Tab`, `Enter`, and `Space` with no mouse. |
| **7** | The shop works in the latest Chrome and Firefox. | **NF** | **Compatibility** | **Y** | Names concrete target browsers (latest Chrome & Firefox) where core purchase flows can be executed and compared. *(Note: could be tightened further by naming the exact core flows, e.g., login → checkout.)* |
| **8** | Error messages should be easy to understand. | **NF** | **Usability** | **N** | **Too vague to fail:** "easy to understand" is subjective with no measurable rule (what the message must state or how quickly a user resolves it). |

Self-check: **5 testable as written** (`1, 3, 4, 6, 7`) and **3 too vague to test** (`2, 5, 8`).

### B.2 Sharpening the Three Vague Requirements (So They Can Fail)

| Vague Requirement | Testable Rewrite *(Measure + Number + Condition)* | How You Would Check |
| :--- | :--- | :--- |
| **Line 2:** *"The shop should be fast."* | On a simulated mid-tier mobile connection (Fast 4G) in Chrome Incognito, the Login and Product List pages achieve **Largest Contentful Paint (LCP) ≤ 2.5 seconds** and **Lighthouse Performance ≥ 90** across two consecutive runs. *(Assumption — to confirm with the product owner → Q1)* | Run Chrome Lighthouse (Navigation, Mobile) twice in Incognito and verify both LCP (`≤ 2.5 s`) and Performance score (`≥ 90`). |
| **Line 5:** *"The shop should work well on phones."* | At viewport widths **`375 × 667 px` and `320 × 568 px`** (portrait) in Chrome and Firefox, the Login, Product List, Cart, and Checkout pages have **0 px of horizontal overflow (`scrollWidth === innerWidth`)**, no clipped/overlapping text or buttons, and all primary interactive controls have touch targets **≥ 44 × 44 px**. *(Assumption — to confirm with the product owner → Q2)* | Open DevTools Device Mode at `375 px` and `320 px`, walk the full checkout flow, inspect `scrollWidth`, bounding boxes, and button dimensions. |
| **Line 8:** *"Error messages should be easy to understand."* | Every login and checkout validation error message **names the specific offending field**, **states why it failed and how to fix it in ≤ 15 plain-language words** (no raw error codes or stack traces), and **5 out of 5 first-time test users** correct a triggered form error on their first retry within **15 seconds**. *(Assumption — to confirm with the product owner → Q3)* | Trigger every validation error (empty fields, locked user, wrong password), inspect copy against the 3-part checklist, and run a 5-user moderated retry check with a stopwatch. |

---

## C · Browser checks

### Log 1 — `https://www.saucedemo.com`

```text
BROWSER CHECKS LOG
Page: Swag Labs (SauceDemo) — https://www.saucedemo.com
Date: 2026-12-01
Browser: Google Chrome 158.0.8127.37 (compared against Mozilla Firefox 159.0)

1 · LIGHTHOUSE
Page audited, mode, device:
  - Login page (https://www.saucedemo.com), Navigation mode, Desktop (2 runs) & Mobile (1 run), clean headless Chrome profile
  - Post-login Inventory page (/inventory.html), Snapshot DOM accessibility check
Pass rule (before):
  - Performance ≥ 90, Accessibility ≥ 90, Best Practices ≥ 90 on both Desktop runs; LCP ≤ 2.5 s on Desktop and Mobile; 0 critical accessibility violations on /inventory.html.
Run 1 / Run 2 (Desktop):
  - Performance: 100 / 100   (FCP 0.5 s / 0.4 s · LCP 0.8 s / 0.7 s · TBT 0 ms · CLS 0.002)
  - Accessibility: 100 / 100
  - Best Practices: 96 / 96  (dropped 4 pts due to console errors from Backtrace 401 & unload policy)
Mobile run:
  - Performance: 95 (FCP 1.6 s · LCP 2.8 s · TBT 0 ms · CLS 0.004) · Accessibility: 100 · Best Practices: 96
Failed audits / opportunities that caught my eye:
  - Performance opportunity: "Reduce unused JavaScript" — Est. savings of 103 KiB on main bundle
  - Best Practices: "Browser errors were logged to the console" — 401 Unauthorized on https://events.backtrace.io/api/summed-events/submit?universe=UNIVERSE&token=TOKEN and "Permissions policy violation: unload is not allowed in this document."
  - Post-login (/inventory.html) DOM audit: <a class="shopping_cart_link" data-test="shopping-cart-link" role="button" aria-label="Cart, empty"> has NO href and NO tabindex="0"; login page headings jump straight to <h4> ("Accepted usernames are:") with no <h1>.
Result: Fail (Mobile LCP 2.8 s > 2.5 s pass rule; post-login shopping cart link fails keyboard/ARIA contract)
Evidence: /tmp/lh_sauce_desk1.json, /tmp/lh_sauce_desk2.json, /tmp/lh_sauce_mob1.json, DOM audit output

2 · KEYBOARD ONLY
Flow I tried:
  - Login as standard_user / secret_sauce → navigate /inventory.html → open burger menu → sort products → add Sauce Labs Backpack → open Cart → remove item → Checkout
Pass rule (before):
  - Every action in the purchase flow works using only Tab / Shift+Tab / Enter / Space / Esc, and a visible focus ring (outline or box-shadow) appears at every Tab stop.
Where focus was invisible, out of order or trapped:
  - Invisible focus: computed CSS sets `outline: none` and `box-shadow: none` on `#user-name`, `#password`, `#login-button`, `#react-burger-menu-btn`, `.product_sort_container`, and `#add-to-cart-*` buttons — a sighted keyboard user cannot see where focus sits.
  - No "Skip to main content" link at top of page.
What I could not reach or activate:
  - CRITICAL: On `/inventory.html`, Tab jumps directly from `#react-burger-menu-btn` (Open Menu) to `SELECT .product_sort_container`, COMPLETELY SKIPPING `<a class="shopping_cart_link" data-test="shopping-cart-link" role="button">` because the `<a>` element has no `href` and no `tabindex="0"`. A keyboard-only user can add products to the cart, but CANNOT open the Cart to check out!
Result: Fail
Evidence: Live Chrome 158 & Firefox 159 Tab-sequence capture (`invTabs` steps 10→11 skip `.shopping_cart_link`)

3 · PHONE WIDTH (375 px, then 320 px, plus 667×375 landscape)
Pass rule (before):
  - Zero sideways scrolling (`scrollWidth === innerWidth`), no cut-off or overlapping controls, and tap targets ≥ 44 × 44 px on primary controls.
What was cut off, overlapping, too small or hidden:
  - Horizontal overflow: 0 px (`scrollWidth = 375` at 375 px; `320` at 320 px; `667` in landscape) — checkout inputs (`290×40 px`) and Checkout button (`290×32 px`) stay inside viewport.
  - Too small tap targets: `#react-burger-menu-btn` (Open Menu) is only `20 × 20 px` on 375 px and 320 px (less than half the 44×44 px mobile guideline); `Checkout` button height is `32 px`; product title links are `20 px` tall.
  - Landscape clipping (`667 × 375 px`): `<select class="product_sort_container">` collapses horizontally to `40 × 30 px`, hiding the selected sort text (`Name (A to Z)`).
Result: Fail (tap target sizes far below 44×44 px and sort dropdown shrinks to 40 px wide in landscape)
Evidence: Live viewport bounding-box audit at 375×667, 320×568, and 667×375

4 · SECOND BROWSER
Browsers compared: Google Chrome 158.0.8127.37 vs Mozilla Firefox 159.0 (1280×800 viewport)
Pass rule (before):
  - Same functional behaviour, same keyboard navigation, same layout, and zero browser-specific console errors.
Differences (layout, controls, messages, behaviour, console):
  - Console errors differ: Chrome logs 3× `Permissions policy violation: unload is not allowed in this document.` (plus Backtrace `401` errors), whereas Firefox logs 0 JS/policy console errors (only the two `401` network responses to `events.backtrace.io`).
  - Keyboard Tab behaviour differs: In Chrome 158, `Tab` on `/inventory.html` stops on `#react-burger-menu-btn` before `.product_sort_container`; in Firefox 159 on macOS, `Tab` skips `#react-burger-menu-btn` and lands directly on `.product_sort_container`.
  - Saved state: Adding Backpack and reloading `/checkout-step-one.html` preserves cart badge `1` via `localStorage` in both browsers, but the SPA route reload itself logs an HTTP `404` on `/checkout-step-one.html` before the client router recovers.
Result: Fail (browser-specific console policy violations and differing Tab reachability of burger menu)
Evidence: Side-by-side Chrome 158 vs Firefox 159 execution trace

INTERESTING (numbers, times, surprises)
- `performance_glitch_user` login took 5,032 ms (> 5 s) in Firefox — failing Requirement #3 ("product list shown within 2 seconds") by 2.5×.
- Login page scored 100/100 in Lighthouse Accessibility, yet the moment you log in to `/inventory.html`, a keyboard user cannot even reach the Cart icon! Proof that an automated 100 score on one page does not mean the app is accessible.
- `https://events.backtrace.io/api/...` fires with placeholder query params `universe=UNIVERSE&token=TOKEN`, causing permanent `401 Unauthorized` network errors on every session.

BUGS (Where · What · When)
- BUG-SD-01: Inventory page · Shopping cart icon (`.shopping_cart_link`) is completely unreachable via Tab key (`<a>` missing `href` and `tabindex="0"`) · whenever navigating with keyboard only in Chrome or Firefox.
- BUG-SD-02: Login & Inventory pages · Focus indicator is invisible (`outline: none; box-shadow: none`) on inputs, login button, menu button, sort dropdown, and Add-to-Cart buttons · whenever tabbing through controls.
- BUG-SD-03: Inventory page · Burger menu button (`20×20 px`) is below 44×44 px touch target minimum, and sort dropdown shrinks to `40×30 px` · on mobile viewports (`375 px`, `320 px`, and `667×375 px` landscape).
- BUG-SD-04: All pages · Chrome console logs `Permissions policy violation: unload is not allowed` and broken `401 Unauthorized` telemetry calls (`universe=UNIVERSE&token=TOKEN`) · on every page load/navigation in Chrome 158.

QUESTIONS I WOULD ASK THE TEAM
- Q-SD1: Is the `events.backtrace.io` placeholder token (`universe=UNIVERSE&token=TOKEN`) a forgotten staging config that should be removed or pointed at a real key?
- Q-SD2: Should direct browser refresh on `/checkout-step-one.html` return HTTP `200` via SPA server fallback instead of HTTP `404`?
```

---

### Log 2 — `https://practicesoftwaretesting.com` (Toolshop v5.0)

```text
BROWSER CHECKS LOG
Page: Practice Software Testing — Toolshop v5.0 — https://practicesoftwaretesting.com (Home + /auth/register)
Date: 2026-12-01
Browser: Google Chrome 158.0.8127.37 (compared against Mozilla Firefox 159.0)

1 · LIGHTHOUSE
Page audited, mode, device:
  - Home catalog page (https://practicesoftwaretesting.com), Navigation mode, Desktop (2 runs) & Mobile (1 run), clean headless Chrome profile
Pass rule (before):
  - Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 90 on both Desktop runs; Mobile LCP ≤ 2.5 s; 0 landmark or heading-order violations.
Run 1 / Run 2 (Desktop):
  - Performance: 97 / 90   (Run 1: FCP 0.5 s, LCP 0.7 s, CLS 0.045 · Run 2: FCP 0.3 s, LCP 0.7 s, CLS 0.198!)
  - Accessibility: 95 / 95
  - Best Practices: 77 / 77 (FAIL — penalized 23 pts by 4× HTTP 401 console errors on `/users/me`)
Mobile run:
  - Performance: 88 (FCP 0.8 s · LCP 4.0 s · TBT 20 ms · CLS 0) · Accessibility: 96 · Best Practices: 77
Failed audits that caught my eye (with exact DOM elements):
  - Accessibility (`heading-order`): Heading levels skip `<h2>` and `<h3>`, jumping from `<h1>` straight to `app-overview > div.row > div#filters > h4.grid-title` and `a.card > div.card-body > h5.card-title`.
  - Accessibility (`list`): `div#filters > fieldset > div.checkbox > ul` contains non-`<li>` children inside `<ul>`.
  - Accessibility (`landmark-one-main`): `<html>` document has no `<main>` landmark.
  - Accessibility (`label-content-name-mismatch`): `button#language` displays visible text "EN" while `aria-label="Select language"` does not contain "EN".
  - Performance opportunities: "Reduce unused CSS" (est. 32 KiB) and "Reduce unused JavaScript" (est. 58 KiB); Mobile LCP reached 4.0 s.
Result: Fail (Best Practices 77 < 90; Mobile Performance 88 & LCP 4.0 s > 2.5 s; 4 Accessibility DOM audits failed)
Evidence: /tmp/lh_tool_desk1.json, /tmp/lh_tool_desk2.json, /tmp/lh_tool_mob1.json

2 · KEYBOARD ONLY
Flow I tried:
  - Home page navigation bar → language selector → Sort dropdown → Price range slider → Search input & Clear/Search buttons → Category checkboxes
Pass rule (before):
  - Tab order follows top-to-bottom visual layout, every control shows a visible focus ring, and dropdown/language items are keyboard-reachable.
Where focus was invisible, out of order or trapped:
  - Out-of-order Tab jump: Tab visits `SELECT[aria-label="sort"]` (`y=621`) → `ngx-slider` min/max handles (`y=757`) → then jumps BACK UP 376 px to `#search-query` (`y=381`), `button.btn-warning ("X", y=381)`, and `button.btn-secondary ("Search", y=381)` before jumping down again to `.icheck` checkboxes (`y=539`).
  - Invisible focus: `SELECT[aria-label="sort"]`, `#search-query`, `button.btn-warning ("X")`, and `button.btn-secondary ("Search")` all compute `outline: none 0px` and `box-shadow: rgba(0, 0, 0, 0) 0px 0px 0px 0px` — completely invisible when focused!
What I could not reach or activate:
  - Language menu items (`[data-test="lang-de"]` .. `[data-test="lang-tr"]`) are `<a class="dropdown-item">` tags without `href`, risking skipped focus in keyboard-only traversal.
Result: Fail
Evidence: Live Chrome 158 & Firefox 159 `homeTabs` coordinate & computed-style log

3 · PHONE WIDTH (375 px, then 320 px, plus 667×375 landscape)
Pass rule (before):
  - Zero horizontal overflow (`scrollWidth === innerWidth`) on Home and Register pages, nothing clipped, and interactive touch targets ≥ 44 × 44 px.
What was cut off, overlapping, too small or hidden:
  - Horizontal overflow at 320 px on `/auth/register`: `scrollWidth = 321 px` vs `innerWidth = 320 px` (1 px horizontal overflow appears at 320 px; Home stays at 375 px / 320 px with 0 overflow).
  - Small touch targets on mobile: category filter checkboxes `input.icheck` are `13 × 13 px` (`14 × 14 px` in Firefox), `Documentation` / `Explore courses` links are `18 px` tall, language button `#language` is `57 × 24 px`, and product `Compare` buttons are `36 × 36 px`.
Result: Fail (1 px horizontal overflow on /auth/register at 320 px and undersized 13×13 px / 24 px touch targets)
Evidence: Live viewport audit on Home (375×667, 320×568, 667×375) and /auth/register (320×568)

4 · SECOND BROWSER
Browsers compared: Google Chrome 158.0.8127.37 vs Mozilla Firefox 159.0 (1280×800 viewport)
Pass rule (before):
  - Identical functional flow, consistent form controls and layout, and zero console errors in either browser.
Differences (layout, controls, messages, behaviour, console):
  - Console errors in BOTH browsers: Anonymous visitors trigger 4× `GET https://api.practicesoftwaretesting.com/users/me → 401 Unauthorized` + `ERROR {message: Unauthorized}` logged directly to the console!
  - Minor cross-browser control differences: `input.icheck` renders `13×13 px` in Chrome vs `14×14 px` in Firefox; `Documentation` / `Explore courses` line height is `18 px` in Chrome vs `20 px` in Firefox; `<select aria-label="sort">` native dropdown chrome differs between Blink and Gecko, and `/auth/register` `#dob` uses `type="text"` instead of `type="date"` (so neither browser renders a native date picker).
Result: Question (visual 1–2 px rendering deltas are minor; the 4× `401 /users/me` console errors reproduce identically in both browsers and are logged as a defect below)
Evidence: Chrome 158 vs Firefox 159 DOM & console comparison output

INTERESTING (numbers, times, surprises)
- Desktop Performance varied by 7 points between back-to-back runs (`97` vs `90`) solely because `CLS` spiked from `0.045` to `0.198` depending on how quickly product cards rendered — demonstrating why Lab 7 instructs running Lighthouse twice and reporting the range!
- Mobile LCP was `4.0 s` (vs `0.7 s` on Desktop) — more than 5.7× slower on simulated mobile network/CPU.

BUGS (Where · What · When)
- BUG-TS-01: All pages (anonymous session) · App sends 4× `GET /users/me` requests returning `401 Unauthorized` and logs `ERROR {message: Unauthorized}` to console, dropping Lighthouse Best Practices to `77` · on every initial load when not signed in.
- BUG-TS-02: Home page (filters sidebar) · Keyboard Tab focus jumps backwards vertically by 376 px (`y=757` price slider → `y=381` search box) and focus outline is completely invisible (`outline: none; box-shadow: 0px`) on Sort, Search input, Clear `X`, and Search button · when navigating with Tab in Chrome or Firefox.
- BUG-TS-03: Home page · Document lacks `<main>` landmark, skips `<h2>`/`<h3>` directly to `<h4>`/`<h5>`, nests invalid children in `div#filters > fieldset > div.checkbox > ul`, and mismatches `button#language` visible text ("EN") vs `aria-label="Select language"` · on every page load (flagged by Lighthouse Accessibility).
- BUG-TS-04: Registration page (`/auth/register`) · Page overflows horizontally (`scrollWidth = 321 px > 320 px`) · at `320 px` phone width.

QUESTIONS I WOULD ASK THE TEAM
- Q-TS1: Why does the frontend call `GET /users/me` four times before any auth token exists in `localStorage`? Should it skip `/users/me` for guest visitors?
- Q-TS2: Is `button#language`'s accessible name intended to be `"Select language (EN)"` so voice-control users saying "Click EN" can activate it?
- Q-TS3: Why is `#dob` on `/auth/register` implemented as `type="text"` instead of `type="date"` — is manual `YYYY-MM-DD` typing intentional for cross-browser test automation?
```

---

### Cross-Site Comparison Summary (Why Comparing Two Pages Matters)

| Dimension | `saucedemo.com` | `practicesoftwaretesting.com` | Key Takeaway |
| :--- | :--- | :--- | :--- |
| **Lighthouse Perf (Desk / Mob)** | `100–100` / `95` (`LCP 2.8 s`) | `90–97` (`CLS 0.045–0.198`) / `88` (`LCP 4.0 s`) | Static SPA loads faster, while API-backed catalog suffers CLS shift & slow mobile LCP. |
| **Lighthouse A11y vs. Real Keyboard** | `100` on Login, yet **Cart is unreachable by keyboard** post-login! | `95–96` with 4 concrete DOM flags + **376 px backward Tab jump** | Automated scores miss real keyboard flow blockers (`<a role="button">` without `href`/`tabindex`, invisible focus). |
| **Best Practices & Console** | `96` (Backtrace `401` + Chrome `unload` policy error) | `77` (4× `401 /users/me` for every guest) | Unhandled `401` calls hurt Best Practices heavily and mask genuine runtime errors in console. |
| **Mobile (`375 px` / `320 px`)** | `0 px` overflow, but `20×20 px` burger button & `40 px` landscape sort | `1 px` overflow on `/auth/register` at `320 px`; `13×13 px` checkboxes | Passing `375 px` does not guarantee `320 px` or landscape usability. |

---

## Open questions

1. **Q1 (Part B — Line 2, Performance threshold):** We assumed **LCP ≤ 2.5 s** and **Lighthouse Performance ≥ 90** on Fast 4G mobile as the concrete definition of *"fast"*. Does the product owner accept those numbers, or is there a stricter SLA (e.g., `≤ 1.5 s` on desktop)?
2. **Q2 (Part B — Line 5, Phone support):** We assumed **`375 px` and `320 px`** minimum supported widths and **`≥ 44 × 44 px`** touch targets. Does the team still support `320 px` narrow devices (iPhone SE 1st gen) or is `375 px` the official floor?
3. **Q3 (Part B — Line 8, Error message clarity):** We assumed a 3-part rule (names field + explains fix in ≤ 15 words + 5/5 users recover in ≤ 15 s). Does the product team maintain an approved UX copy style guide for validation messages?
4. **Q4 (`saucedemo.com` — Keyboard Checkout blocker):** Is `<a class="shopping_cart_link">` intentionally missing `href` / `tabindex="0"` as a planted accessibility defect, or should it be upgraded to a native `<button>` / `<a href>`?
5. **Q5 (`saucedemo.com` — Telemetry & SPA 404):** Should the broken `events.backtrace.io` (`universe=UNIVERSE&token=TOKEN`) calls and `/checkout-step-one.html` reload `404` be fixed before release?
6. **Q6 (`practicesoftwaretesting.com` — Guest `/users/me` 401s):** Should the Angular auth service check for a local token before calling `GET /users/me` so anonymous visitors do not receive four `401` errors on every load?
7. **Q7 (`practicesoftwaretesting.com` — CLS & Mobile LCP):** Should product card skeletons reserve fixed image heights to eliminate the `CLS 0.198` layout shift and bring Mobile LCP below `2.5 s`?
