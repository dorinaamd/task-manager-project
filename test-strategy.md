# Test Strategy — saucedemo.com

**Names:** Cristea Alexandru · **Group:** INFA241

## 1. Goal and scope

Confirm that login, the product list and its sorting, the product page, the cart, the three-step checkout and logout do what the Lab 1 cases and the Lab 7 requirements describe — and that the shop comes through four quick quality checks.

Out of scope, always: saucedemo's own servers and hosting, the pages behind the footer links (X, Facebook, LinkedIn), and any real payment or customer data.

## 2. Techniques

- **EP + BVA** across the three checkout fields (First name, Last name, Zip/Postal code).
- **Decision table** for login: account type against password correct, wrong or empty.
- **State transitions** through Cart → Your information → Overview → Complete, with Cancel and Back included.
- **Pairwise** over browser × screen width × account.
- **Time-boxed exploratory testing** for every new menu entry or page, and for the four special accounts (`problem_user`, `error_user`, `visual_user`, `performance_glitch_user`).

## 3. Levels and types

System level, exercised through the browser UI. On the functional side: smoke (login → product list), regression, and confirmation of fixed defects.

Four non-functional checks ride along with every release:

1. Lighthouse — Accessibility at least 90 on login and the product list.
2. Keyboard only — login → add → cart → remove → checkout, with every control reachable and focus visible.
3. Phone widths of 375 px and 320 px — nothing cut off, overlapping or scrolling sideways.
4. A second browser — identical behaviour and appearance in Chrome and Firefox.

## 4. Environment and data

- Current desktop Chrome and current Firefox, private windows with no extensions; the exact versions are written down at every run.
- The six saucedemo accounts, password `secret_sauce`.
- Synthetic checkout data, for example First name `Test`, Last name `User`, Zip `2001`.
- The cart is emptied with "Reset App State" before each run.
- **Never:** real credentials, real card or personal data, load or flood testing.

## 5. Tools

- A spreadsheet for test cases and results.
- Word or Google Docs for these documents, kept in one shared folder, with the date in each file name.
- Lighthouse inside the browser DevTools.
- A single defect log with a Where · What · When title, steps, expected and actual results, browser versions and an evidence file name.
- No Jira and no TestRail.

## 6. Priorities and rules

- **Order of work:** login and session first, then checkout completion and required fields, then the cart, then product pages and sorting, then logout and reset, then the four non-functional checks.
- Nothing ships with an open Critical defect.
- Any non-functional check that failed in the previous release is re-run before the next one.
- Every defect gets a Where · What · When title and steps that another person can follow.
- This page is reviewed at every milestone.
