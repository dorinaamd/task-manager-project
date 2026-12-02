# Test Strategy — saucedemo.com (Swag Labs)

**Name:** Vrabie Dragoș · **Group:** TI-241 · **Source:** Lab 8, part A

## 1. Goal and scope

Check that a shopper can log in, find a product, manage the cart and finish checkout with a correct total, with the mouse, with the keyboard only and at phone width.

Never in scope: pages outside saucedemo.com (About, footer social links), the hosting server and the backtrace.io service themselves.

## 2. Techniques

- **EP + BVA** on every input field (login, First name, Last name, Postal code) and on cart size (0, 1, 5, 6 products).
- **Decision table** for login (account × password state).
- **State transitions** for checkout (Cart → Your information → Overview → Complete, with Cancel and Back) and for the side menu.
- **Pairwise** for account × browser × screen width.
- **Exploratory:** 30 minutes on every new feature, with `problem_user` and `error_user`.

## 3. Levels and types

System level, black box, through the browser.

- **Functional:** login, sort, cart, checkout, menu, plus a regression test for every bug ever fixed.
- **Non-functional**, four checks on every release:
  - Lighthouse (Navigation, Desktop × 2 + Mobile)
  - keyboard only through the purchase flow
  - phone width (375 px, then 320 px)
  - a second browser

## 4. Environment and data

| Item | Value |
|------|-------|
| Site | the public site www.saucedemo.com |
| Main browser | Chrome (latest) |
| Second browser | Safari (latest) |
| Accounts | only the six demo accounts, password `secret_sauce` |
| Forbidden | real names, addresses, card or personal data; automated load tests or security scans against the public site |

## 5. Tools

| Purpose | Tool |
|---------|------|
| Bugs | GitHub Issues, one issue per bug written as Where · What · When, with a screenshot |
| Test cases | one shared Google Sheet |
| Documents and evidence | one Google Drive folder (screenshots, Lighthouse HTML reports) |
| Running checks | Chrome DevTools, Lighthouse, Playwright (keyboard and screen-width runs) |

## 6. Priorities and rules

**Order:** checkout and cart first (that is where the money and the order total live), then login (if it breaks nothing else can be tested), then product list and sort, product page, menu.

**Rules never broken:**

- No release with an open Critical defect.
- The pass rule of a check is written before the check runs.
- A Lighthouse score never replaces the keyboard check.

This page is reviewed when a new feature is added.
