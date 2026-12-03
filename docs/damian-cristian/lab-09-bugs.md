# Lab 9 — Bugs found in Daybreak Tasks

**Student:** Damian Cristian · **Group:** TI-241

Full bug reports (steps, actual vs expected result, severity, root cause in the code) are in [`docs/bugs.md`](../bugs.md). Found by exploratory testing on http://localhost:5173/ and confirmed by reading the source.

| ID | Bug | Severity | Root cause |
|---|---|---|---|
| BAG1 | A task can be created with an empty title | High | `TaskForm.tsx` — no title check in `handleSubmit` |
| BAG2 | Leading space: title not capitalised; spaces-only title accepted | Medium | `TaskForm.tsx` — `capitalize` has no `trim()` |
| BAG3 | Delete removes every task with the same title | High | `App.tsx` — filters by `title`, not `id` |
| BAG4 | Delete, edit and Done are lost after refresh | High | `App.tsx` — `localStorage` saved only when adding |
| BAG5 | Sort by priority is wrong | Medium | `App.tsx` — alphabetical `localeCompare` |
| BAG6 | Edit form does not show the current note / importance / category | Medium | `TaskList.tsx` — `handleEdit` sets fixed values |
| BAG7 | After Save, importance becomes Low and category Hobby | High | same as BAG6 |
| BAG8 | Edit dropdowns do not change visually | Medium | `TaskList.tsx` — wrong `value` binding |
| BAG9 | Save on a completed task makes it not completed | Medium | `TaskList.tsx` — `handleSaveEdit` always sets `completed: false` |
| BAG10 | Cancel in Edit marks the task as completed | High | `TaskList.tsx` — Cancel calls `onToggleComplete` |
| BAG11 | Edit allows an empty or lowercase title | Medium | `TaskList.tsx` — `handleSaveEdit` has no check and no capitalise (R1, R6) |
| BAG12 | Wrong cursor on the Edit button | Low | `TaskList.tsx` — `cursor-wait` class |
| BAG13 | Wrong cursor on the Cancel button | Low | `TaskList.tsx` — `cursor-text` class |
| BAG14 | Completed tasks look almost the same as active ones | Low (UX) | background contrast 1.13:1 (measured in lab 7) |

**Totals:** 14 bugs — 5 High, 6 Medium, 3 Low. The High ones all lose or corrupt user data, so Delete / Edit / refresh are order 1 in the [test plan](test-plan.md).
