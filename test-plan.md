# Test Plan — saucedemo.com, sprint of 16–20 November 2026

**Names:** Cristea Alexandru · **Group:** INFA241

## 1. Scope

**In scope:** signing in with all six accounts; the product list and its sorting; the product page; adding to and removing from the cart, and keeping carts separate between users; the three-step checkout together with its required-field errors; logout and reset; and the four non-functional checks — Lighthouse, keyboard only, 375 px and 320 px, Chrome plus Firefox — applied to login, the product list, the cart and checkout.

**Out of scope, with reasons:**

- (a) a pass/fail time budget for `performance_glitch_user` — Lab 7 left the number undecided, and it is still an open question;
- (b) landscape orientation and physical phones — neither was covered in Lab 7, and no device is on hand;
- (c) the pages behind the footer links — they are not part of our site;
- (d) payment — saucedemo has no payment step;
- (e) the "Dynamic Catalog" entry and the "Generate PDF order" button — both surfaced during Lab 7 without being specified, so they get a 30-minute exploratory look instead of written cases.

## 2. Risk and order

| Feature | Likelihood (H/M/L) | Impact (H/M/L) | Order | Why |
|---------|---|---|---|-----|
| Checkout, required fields and completion | M | H | 1 | The money path: one failure here stops every order. |
| Login per account type (locked_out, error, problem) | M | H | 2 | Every later flow sits on top of it, and the accounts differ on purpose. |
| Cart add/remove and separation between users | M | H | 3 | A wrong cart produces a wrong order; TC-005 from Lab 1 targets exactly this leakage. |
| Keyboard access (focus ring, cart not reachable by Tab) | H | M | 4 | It already failed in Lab 7 (B1, B2), which is why likelihood is High; impact stays Medium because the mouse still works. |
| Product list, sorting and product pages | M | M | 5 | A wrong order or a wrong product page misleads the choice but blocks nothing. |
| Logout, reset and error-message display | L | M | 6 | Rarely touched; the clipped login error (B3) is cosmetic. |

## 3. Approach

Built on the Strategy: a decision table for the login and checkout rules, EP plus BVA across the three checkout fields, state transitions for Cart → Complete, and 30 minutes of exploratory work per special account. Two items carry over from my Lab 7 list — the keyboard-only flow is re-run because it failed (B1, B2), and the clipped login error is checked again at 320, 375 and 1280 px (B3).

## 4. Environment and data

Current desktop Chrome and current Firefox in private windows; if Chrome is unavailable, Brave 157 stands in and its version is recorded. The six accounts all use password `secret_sauce`. Checkout data is synthetic, and the cart is emptied with "Reset App State" before each run.

## 5. Who and when

| Date | Who | What |
|------|-----|------|
| Mon 16 Nov | Me | Login across the six accounts (decision table); checkout rules with EP and BVA. |
| Tue 17 Nov | Me | Cart, separation between users, state transitions; exploratory sessions on the special accounts. |
| Wed 18 Nov | Me | Keyboard-only re-run; Lighthouse on login and product list. |
| Thu 19 Nov | Me | Widths of 375 px and 320 px; the same flow repeated in Chrome and Firefox. |
| Fri 20 Nov | Me | Retest of the failures, the defect log, the exit-criteria check. |

## 6. Risks to the plan

- The site may change between runs: Lab 7 turned up a "Dynamic Catalog" entry and a "Generate PDF order" button that none of my Lab 1 cases mention. **Mitigation:** write down the date and anything new at the start of each day, and re-run every High-risk case after a change.
- One tester means no second pair of eyes. **Mitigation:** on Friday, read the exit criteria and the DoD as though they belonged to a stranger, and note every line I cannot tick.

## 7. Exit criteria

- [ ] All ten Lab 1 cases (TC-001 to TC-010) and every case behind risk rows 1–3 have a recorded result and an evidence file name.
- [ ] No open Critical defect; each open Major defect has an owner and a written decision to fix or accept.
- [ ] The keyboard-only flow reaches the cart with a visible focus ring at every stop — or every remaining gap is accepted in writing against a defect number.
- [ ] Lighthouse Accessibility is at least 90 on login and the product list, and there is no overlap and no sideways scrolling at 375 px and 320 px.
- [ ] At least 90% of the planned cases pass, and the count appears in the results sheet.
