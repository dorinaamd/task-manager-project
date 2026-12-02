# Test Plan — saucedemo.com, Sprint 1 (09.11.2026 – 20.11.2026)

**Name:** Vrabie Dragoș · **Group:** TI-241 · **Source:** Lab 8, part B

`L7-n` = an item from my Lab 7 list (table at the end of this file).

## 1. Scope

**IN:** checkout (all 3 steps), cart, login, product list and sort; keyboard-only and phone-width checks on these features.

**OUT:**

- **Product page and side menu:** not changed this sprint and no failed check in Lab 7; they get only the release regression run.
- **Error reporting to backtrace.io (L7-6):** out until the team answers L7-12 (is it meant to work?). Reported once, not tested.
- **HTTP 404 on reload (L7-5):** it is the hosting server, which the Strategy keeps out of scope. Reported once, not retested.
- **About link and footer social links:** they leave saucedemo.com.

## 2. Risk and order

| Feature | Likelihood | Impact | Order | Why |
|---------|------------|--------|-------|-----|
| Checkout (3 steps) | H | H | 1 | Two Lab 7 bugs here (L7-2, L7-4). The user loses the order or pays for nothing: on a real shop this is money. |
| Cart | H | H | 2 | Cart icon not reachable by keyboard (L7-1); the cart feeds the checkout total. Below checkout because the money is lost at checkout. |
| Login (6 accounts) | M | H | 3 | Rules combine (account × password); no Lab 7 failure, but if it breaks nobody can buy. |
| Product list and sort | L | M | 4 | Same result in Chrome and Safari in Lab 7; a wrong sort costs time, not money. |

## 3. Approach

Follows the Strategy.

- **Checkout:** state transitions (every Continue, Cancel, Back, Finish, and Overview opened by URL) and EP + BVA on the three fields and on cart size 0 / 1 / 5 / 6, which retests L7-4.
- **Login:** decision table, 6 accounts × 3 password states (right, wrong, empty) = 18 rules.
- **Non-functional:** a keyboard-only run of the purchase flow (log in → add to cart → cart → checkout → Finish) in both browsers, which retests L7-1, L7-2 and L7-3; Lighthouse Desktop × 2 + Mobile on the login page; cart and checkout at 375 px and 320 px.

## 4. Environment and data

- www.saucedemo.com on macOS, Chrome 156 and Safari (latest).
- **Accounts:** `standard_user` for all flows; `locked_out_user`, `problem_user` and `error_user` for the login table and exploratory runs.
- **Prepared data:** one checkout set (Ana / Popescu / 2001); carts with 0, 1, 5 and 6 products; field values for EP + BVA (empty, spaces only, 1 character, 50 characters, digits and symbols).

## 5. Who and when

| Who | What | When |
|-----|------|------|
| Vrabie Dragoș | Checkout and cart | 09.11 – 13.11.2026 |
| Vrabie Dragoș | Login and product list | 16.11 – 17.11.2026 |
| Vrabie Dragoș | Non-functional checks (Lighthouse, keyboard, phone width, second browser) | 18.11 – 19.11.2026 |
| Vrabie Dragoș | Retest of fixed bugs and the exit report | 20.11.2026 |

## 6. Risks to the plan

- **I am the only tester:** if I lose 2 or more days, order 4 (product list and sort) is dropped first and moved to the next sprint; checkout, cart and login are never dropped.
- **saucedemo.com is a public demo we do not control:** it may be down or change mid-sprint. Checkout and cart run in week 1; if the site changes, all order 1–2 cases are re-run.

## 7. Exit criteria

- [ ] All cases for order 1–3 (checkout, cart, login) run in Chrome and in Safari
- [ ] 0 open Critical defects (Critical = an order finishes with a wrong total or an empty cart, or no order can be finished)
- [ ] Every open Major defect has an owner and a target sprint
- [ ] At least 90% of planned cases pass
- [ ] L7-1, L7-2, L7-3 and L7-4 each retested, with the result (fixed / still open) and a screenshot in the evidence folder

## My Lab 7 list (referenced above)

| # | Page or feature | Finding or question | Type |
|---|-----------------|---------------------|------|
| L7-1 | Header · cart icon | The cart icon cannot be reached with Tab; the cart opens only by typing the URL. | Bug |
| L7-2 | Checkout · Your information | Enter in a field presses Cancel, not Continue: the form is cleared and the cart opens. | Bug |
| L7-3 | All pages | No visible focus on buttons, links and fields when using the keyboard. | Bug |
| L7-4 | Checkout | An order is accepted with an empty cart (Total $0.00, "Thank you for your order!"). | Bug |
| L7-5 | Inventory, cart, checkout pages | The server answers HTTP 404 on reload or direct link, although the app still draws the page. | Bug |
| L7-6 | All pages | Error reporting sends placeholder "UNIVERSE" / "TOKEN" to backtrace.io and gets 401. | Bug |
| L7-10 | Checkout | Should checkout be blocked when the cart is empty? | Question |
| L7-11 | Checkout · Your information | Should Enter in the checkout form mean Continue? | Question |
| L7-12 | All pages | Is error reporting meant to work here? Right now a real crash would not be recorded. | Question |
