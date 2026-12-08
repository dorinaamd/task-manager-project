# Test Strategy — Daybreak Tasks

**Author:** Damian Cristian · **Group:** TI-241 · Lab 8

## 1. Goal and scope

Check that Daybreak Tasks does what the README promises (features F1–F6, requirements R1–R6) and that a normal user does not lose data. The app is front-end only (React + Vite), data is stored in the browser's `localStorage`.

| Feature | Requirement links |
|---|---|
| F1 Add a task | R1 Title and Importance required · R2 Description and Category optional · R3 not completed by default · R4 Importance = Medium · R5 Category = Work · R6 Title starts with a capital |
| F2 Delete a task | — |
| F3 Edit a task | R1, R6 also apply when editing |
| F4 Mark complete / incomplete | R3 |
| F5 Filter by category | R5 |
| F6 Sort by importance | R4 |

## 2. Techniques

- **Equivalence Partitioning + BVA** on the Title: empty, spaces only, leading space, lowercase start, 1 character, very long text.
- **Decision table** for sorting and filtering: Importance × sort order × category filter.
- **State transitions** for one task: Active → Editing → Saved / Cancelled, Active ↔ Done, Deleted. Many of my bugs are here (BAG9, BAG10).
- **Exploratory testing** in time-boxed sessions, plus **reading the source** to find the root cause.
- **Persistence check**: every action is repeated with a page refresh after it.

## 3. Levels and types

- **System level, black-box** through the browser — the main level.
- **UI automation** with Playwright for the regression set (lab 10).
- **Non-functional** checks from lab 7: load time, keyboard only, contrast, screen widths 320–1280 px.
- No unit tests and no backend tests — the app has no backend.

## 4. Environment and data

- Local: `npm run dev`, http://localhost:5173/.
- Browser: Chrome (main), Chromium via Playwright; Firefox for a quick comparison.
- Clear `localStorage` before every test so tests do not affect each other.
- Test data: tasks with Low / Medium / High importance, all 4 categories, two tasks with the **same title** (needed for BAG3), one long title, one title with a leading space.

## 5. Tools

Chrome DevTools (Application → Local Storage, device mode), Playwright, GitHub (branches, pull requests), `docs/damian-cristian/bugs.md` for bug reports.

## 6. Priorities and rules

1. Test first what can lose user data: Delete, Edit/Save, refresh (persistence).
2. Then the README requirements R1–R6.
3. Then sort / filter, then look and feel.
- Every bug has: steps, expected vs actual result, severity, and root cause in the code.
- A fixed bug gets a regression test before it is closed.
