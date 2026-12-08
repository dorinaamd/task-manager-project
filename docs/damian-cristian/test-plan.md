# Test Plan — Daybreak Tasks

**Author:** Damian Cristian · **Group:** TI-241 · Lab 8
**Follows:** [test-strategy.md](test-strategy.md)

## 1. Scope

**In scope:** F1–F6 and R1–R6 from the README, data kept after refresh, the lab 7 checks (keyboard, contrast, 320/375 px widths).

**Out of scope (and why):**
- Backend, accounts, sync between devices — the app has none.
- Very old browsers and real phones — no devices in the lab; we use DevTools device mode.
- Performance under heavy load — single-user local app; one quick test with 200 tasks is enough.

## 2. Risk and order

Risk = how likely × how bad.

| Area | Likely | Impact | Order | Why |
|---|---|---|---|---|
| Delete / Edit / Save / refresh (data loss) | H | H | 1 | Losing or changing a task silently is the worst case (BAG3, BAG4, BAG7) |
| Add task + R1, R6 validation | H | M | 2 | Core feature; empty title already gets through (BAG1) |
| Mark Done / Undone and Edit states | M | M | 3 | State mixes found (BAG9, BAG10) |
| Sort by importance | M | M | 4 | Wrong order (BAG5) |
| Filter by category | L | M | 5 | Simple filter, still check every category |
| Look, contrast, widths | M | L | 6 | Annoying but no data loss (BAG12–BAG14, lab 7) |

## 3. Approach

- Test cases from EP/BVA on the title, a decision table for sort × filter, a state diagram for one task.
- One 30-minute exploratory session on Edit (the riskiest area).
- After every action: refresh and check that the change is still there.
- Automate the main flows with Playwright (lab 10).

## 4. Environment and data

- `npm run dev` on http://localhost:5173/, Chrome latest, Playwright Chromium.
- `localStorage` cleared before each test.
- Data: 3 tasks (Low / Medium / High), 4 categories, 2 tasks with the same title, a title starting with a space, a title of 1 character.

## 5. Schedule

| Day | Work |
|---|---|
| Day 1 | Order 1–2: add, delete, edit, refresh |
| Day 2 | Order 3–5: states, sort, filter |
| Day 3 | Order 6 + exploratory session; write bug reports |
| Day 4 | Retest, automate regression tests, final report |

## 6. Risks to the plan

- Requirements are incomplete (README says so) → I write my assumption in the test and ask the teacher.
- Shared repo: other students' branches can change files → work only on my branch.
- Bugs block other tests (e.g. BAG4 breaks every refresh check) → note it and test without refresh first.

## 7. Entry and exit criteria

**Start when:** the app runs locally, README is read, test data is ready.

**Done when:**
- every F1–F6 and R1–R6 has at least one executed test;
- every failed test has a bug in `docs/damian-cristian/bugs.md` with steps and severity;
- no High bug is left without a report;
- the Playwright regression tests run green on the expected behaviour or are marked as known failures.

## 8. Result so far

14 bugs found — 5 High, 6 Medium, 3 Low. See [lab-09-bugs.md](lab-09-bugs.md).
