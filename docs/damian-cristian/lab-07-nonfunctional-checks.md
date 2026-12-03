# Lab 7 — Functional vs Non-Functional, and Browser Checks

**Student:** Damian Cristian · **Group:** TI-241
**App under test:** Daybreak Tasks, `npm run dev` on http://localhost:5173/
**Environment:** macOS, Chromium 159 (Playwright, headless), viewport 1280 × 800 unless stated. Date: 2026-12-03.

## A · Technique check (Daybreak examples)

| Situation | Technique | Why |
|---|---|---|
| The title can be any text; I cannot type every string | Equivalence Partitioning | Too many inputs → pick one value per class (empty, spaces only, lowercase start, normal) |
| A list with 0, 1 and many tasks | Boundary Value Analysis | Bugs hide at the edges of a count |
| Sort result depends on Importance and on the chosen sort order | Decision Table | The outcome depends on a combination of conditions |
| A task goes Active → Editing → Saved / Cancelled → Done | State Transition | Behaviour depends on the current state (BAG9, BAG10 are state bugs) |
| 3 importances × 4 categories × 2 sort orders × 2 filters | Pairwise | Many options multiply; pairs cover them with few tests |

## B · Requirements: functional (F) or non-functional (NF)?

| # | Requirement | F / NF | Testable? |
|---|---|---|---|
| 1 | Title and Importance are required (R1) | F | Yes |
| 2 | Title starts with a capital letter (R6) | F | Yes |
| 3 | The app should load fast | NF – performance | No, no number |
| 4 | The page is usable on phones | NF – compatibility | No, no width or pass rule |
| 5 | A user can create and complete a task with the keyboard only | NF – accessibility | Yes |
| 6 | Text is easy to read | NF – usability / accessibility | No, subjective |

**Rewritten so they can fail:**

| Vague | Testable version |
|---|---|
| Load fast | On localhost, the page is fully loaded (load event) in ≤ 1 s on 3 runs in a row |
| Usable on phones | At 320 px and 375 px width there is no horizontal scroll (`scrollWidth = innerWidth`) and no control is cut off |
| Easy to read | All text meets WCAG AA contrast: ≥ 4.5:1 for normal text, ≥ 3:1 for large text |

## C · Checks I ran (results are what I observed)

Measured with a small Playwright script plus visual screenshots.

### 1. Load time

Pass rule: load event ≤ 1 s, 3 runs, fresh browser context each time.

| Run | DOMContentLoaded | Load | Requests |
|---|---|---|---|
| 1 | 120 ms | 122 ms | 13 |
| 2 | 39 ms | 40 ms | 13 |
| 3 | 41 ms | 41 ms | 13 |

**Result: PASS.** Note: this is the dev server on my own machine, so it is the best case; a real network and a production build would give different numbers.

### 2. Keyboard only

Pass rule: create a task and mark it done using only Tab, Enter and Space; focus is always visible.

- Tab order: Title → Note → Importance → Category → Create Task → Category filter → Sort → task buttons. Logical, top to bottom.
- Enter inside the Title field creates the task. **PASS**
- Tab reaches "Mark Done"; Space marks the task done. **PASS**
- Focus is visible (browser default blue outline) on every control. **PASS**
- The "Importance" and "Category" captions are plain `<div>`s, not `<label>`s, and the inputs only have a placeholder. A screen reader announces the two dropdowns without a name. **Issue (accessibility).**

### 3. Contrast (WCAG AA)

Measured from the computed colours of the page.

| Text | Ratio | AA (4.5:1) |
|---|---|---|
| Header title, white on indigo | 6.29 | PASS |
| "Create Task" button, white on indigo | 6.29 | PASS |
| "Importance: Medium" (12 px grey) on active / completed card | 4.34 / 3.86 | FAIL |
| "Mark Done" button, white on teal | 2.49 | FAIL |
| "Mark Undone" button, white on purple | 3.96 | FAIL |
| "Delete" button, white on rose | 3.67 | FAIL |
| "Edit" button, white on amber | 2.15 | FAIL |
| Placeholder "What do you need to do?" | 2.54 | FAIL |
| Completed card background vs active card | 1.13 | almost no difference (same as BAG14) |

**Result: FAIL** — all small task buttons are below 4.5:1; "Edit" is the worst.

### 4. Screen widths

Pass rule: no horizontal scroll and nothing cut off at 320, 375, 768, 1280 px.

| Width | Page width | Columns of cards | Result |
|---|---|---|---|
| 320 px | 323 px (3 px overflow) | 1 | **FAIL** — the filter and sort dropdowns do not fit; "Priority: Low to High" is cut at the right edge |
| 375 px | 375 px | 1 | PASS |
| 768 px | 768 px | 2 | PASS |
| 1280 px | 1280 px | 3 | PASS |

Also: the task buttons are 24 px high on every width, below the usual 44 px touch target on phones.

### 5. Many tasks (extra)

- Added 200 tasks through the form in about 7 s (Playwright typing speed). No console errors or warnings.
- Changing the sort order with 201 tasks redrew the list in 11 ms.
- `localStorage` held about 21.7 KB; after reload all 201 tasks were still there.
- The page becomes about 10,000 px long; there is no search or paging. Not a bug in the requirements, but hard to use with many tasks.

## Summary

| Check | Result |
|---|---|
| Load time | PASS |
| Keyboard only | PASS (dropdowns have no labels) |
| Contrast | FAIL (5 elements below AA) |
| Widths | FAIL at 320 px |
| Many tasks | PASS for speed, poor usability |

Not checked: Firefox and Safari (only Chromium was installed for Playwright), real phones, screen reader.
