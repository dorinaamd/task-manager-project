# Daybreak Tasks — Test Strategy

Student: Gurău Maxim, INFa-241 · Lab 9 · 8 December 2026

## Six-line strategy

1. Check the six Daybreak Tasks features against the repository README.
2. Prioritize Edit and Delete because they can lose or unexpectedly change user data.
3. Use exploratory scenarios, boundaries and comparisons of the task before and after an action.
4. Run each scenario in an isolated browser context with synthetic tasks.
5. Record real results and screenshots, then read the source to explain reproducible defects.
6. Submit the strategy, plan and bug reports for teacher review without fixing product code.

No prior Lab 8 strategy or plan was found in the QAREP workspace. This strategy therefore uses the Lab 9 fallback in the supplied task brief, adapted to Daybreak Tasks.

## Scope and requirements

In scope: Add, Delete, Edit, Complete/Incomplete, category filtering and importance sorting. Include duplicate titles, single-field edits and cancellation. The test design is manual/exploratory; the recorded execution used real Chromium interactions through a local Playwright verification script. It is not a claim of human manual execution.

| ID | Requirement |
| --- | --- |
| R1 | Title and Importance are required. |
| R2 | Description and Category are optional. |
| R3 | Completeness defaults to false. |
| R4 | Importance defaults to Medium. |
| R5 | Category defaults to Work. |
| R6 | Title starts with a capital letter. |

Out of scope: backend/API, accounts, permissions, performance/load, security testing, mobile and other browser engines. Reload persistence is a useful follow-up but is not included in the recorded 16 cases.

## Risk priorities

| Feature | Likelihood | Impact | Priority and reason |
| --- | --- | --- | --- |
| Delete | High | High | P1: deleting one item must not remove other tasks. |
| Edit/Cancel | High | High | P1: preserve untouched fields and completion state. |
| Add/required fields | Medium | High | P1: reject invalid input and preserve entered data. |
| Complete/Incomplete | Medium | Medium | P2: correct state after each action. |
| Sort | Medium | Medium | P2: importance order should match the control label. |
| Filter | Medium | Medium | P2: hide only nonmatching categories. |
| Defaults/capitalization | Low | Medium | P2: check initial and saved values. |

## Environment and data

Windows; Node 26.13.0; Vite 5.4.0; Playwright 1.65.2; Chromium 159.0.8154.6; desktop viewport 1280 × 900. App served at `http://127.0.0.1:5173` with fresh browser storage for each case. Synthetic titles include `Call mom`, `Prepare report` and `Read chapter`; notes, categories and all three importance values are varied.

Lab 9 source baseline: `c011dae`. The development server ran from the isolated Lab 10 worktree at `ac3f456`; `git diff` confirmed identical product source content (only file mode differences). No product behaviour was modified.

## Entry and exit criteria

Entry: README and source available; dependencies installed; app starts; clean isolated storage; cases have expected results before execution.

Exit for this testing assignment: execute all planned cases, document reproducible failures with evidence and root causes, and submit the branch for review. A passing product release is not an exit criterion: known defects remain intentionally present. Execution: **11 Pass, 5 Fail, 0 Blocked** across 16 cases. UI-tool restrictions prevented an additional interactive inspection session; they did not block the Chromium scenario runs.

Deliverables: [test plan](test-plan.md), [bug reports](bug-reports.md), six evidence images, and a pull request. A classmate review with two line comments remains a student action because no classmate PR was identified.
