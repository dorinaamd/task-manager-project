# Lab 6 — Decision Table, State Transitions, Pairwise

**Student:** Damian Cristian · **Group:** TI-241

## A · Decision table — Loan approval

**Rules:** good credit + income ≥ 3000 → approve; good credit + income < 3000 → manual review; bad credit → reject, unless customer for 5+ years → manual review.

**Conditions:** C1 good credit · C2 income ≥ 3000 · C3 customer 5+ years.

### Full table (2³ = 8 columns)

| | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| C1 Good credit | Y | Y | Y | Y | N | N | N | N |
| C2 Income ≥ 3000 | Y | Y | N | N | Y | Y | N | N |
| C3 Customer 5+ yrs | Y | N | Y | N | Y | N | Y | N |
| Approve | X | X | | | | | | |
| Manual review | | | X | X | X | | X | |
| Reject | | | | | | X | | X |

### Collapsed table (8 → 4 rules)

Columns with the same action that differ in only one condition are merged; that condition becomes "–" (does not matter).

| | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| C1 Good credit | Y | Y | N | N |
| C2 Income ≥ 3000 | Y | N | – | – |
| C3 Customer 5+ yrs | – | – | Y | N |
| Action | Approve | Manual review | Manual review | Reject |

### Tests (one per rule)

| Rule | Data | Expected |
|---|---|---|
| R1 | good credit, income 4500, customer 2 years | Approved |
| R2 | good credit, income 2000, customer 7 years | Manual review |
| R3 | bad credit, income 5000, customer 6 years | Manual review |
| R4 | bad credit, income 5000, customer 1 year | Rejected |

For the "–" conditions I picked the value that would tempt a wrong result (R4 has a high income) to prove the condition really does not matter.

## B · State transitions — ATM

**States:** Idle · Card inserted · PIN accepted · Card retained.
**Events:** insert card · correct PIN · wrong PIN (3rd time) · cancel · withdraw cash.

| State / Event | insert card | correct PIN | wrong PIN ×3 | cancel | withdraw |
|---|---|---|---|---|---|
| Idle | Card inserted | – | – | – | – |
| Card inserted | – | PIN accepted | Card retained | Idle | – |
| PIN accepted | – | – | – | Idle | Idle |
| Card retained | – | – | – | – | – |

20 cells: 6 valid transitions, 14 dashes (not allowed).

**Valid transition tests**

| # | From | Event | Expected |
|---|---|---|---|
| V1 | Idle | insert card | asks for PIN |
| V2 | Card inserted | correct PIN | menu shown |
| V3 | Card inserted | wrong PIN 3 times | card kept |
| V4 | Card inserted | cancel | card returned, Idle |
| V5 | PIN accepted | cancel | card returned, no cash |
| V6 | PIN accepted | withdraw 200 lei | cash + card returned, Idle |

**Invalid transition tests (dashes)**

| # | From | Event | Expected |
|---|---|---|---|
| I1 | Idle | withdraw | refused, stays Idle |
| I2 | Card inserted | withdraw before PIN | refused, still asks PIN |
| I3 | Card retained | correct PIN | refused, card not returned |
| I4 | PIN accepted | insert second card | refused |

## C · Pairwise — "Create account" page

Parameters: Browser (Chrome, Firefox, Edge) × Device (Laptop, Phone, Tablet) × Language (EN, RO, RU) × Sign-up (Email, Google) = **54** combinations.

| # | Browser | Device | Language | Sign-up |
|---|---|---|---|---|
| 1 | Chrome | Laptop | EN | Email |
| 2 | Chrome | Phone | RO | Google |
| 3 | Chrome | Tablet | RU | Google |
| 4 | Firefox | Laptop | RO | Google |
| 5 | Firefox | Phone | RU | Email |
| 6 | Firefox | Tablet | EN | Email |
| 7 | Edge | Laptop | RU | Google |
| 8 | Edge | Phone | EN | Google |
| 9 | Edge | Tablet | RO | Email |

**9 tests instead of 54.** Every pair of values appears at least once (45 pairs). 9 is the minimum, because Browser × Device alone has 3 × 3 = 9 pairs.

**Extra test added by hand:** Firefox + Phone + RU + Google — risky triple (Google pop-up on phone, long Russian labels, Cyrillic name from the Google profile).

**What pairwise can miss:** bugs that need 3 specific values together, and values that were never listed (e.g. Safari).

## Open questions

1. Is income of exactly 3000 approved? Monthly or yearly?
2. Does the ATM show remaining PIN attempts, and does the counter reset after cancel?
3. After a card is retained, does the ATM go back to Idle for the next customer?
