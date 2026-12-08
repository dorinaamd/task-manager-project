# Lab 10 findings

**Author:** Ciubotaru Stanislav · **Group:** TI-241 · **File:** `tests/ciubotaru-stanislav.spec.ts` · Playwright, Chromium

## My tests
| Test | Rule | Result |
|---|---|---|
| the app loads and shows its heading | — | Pass |
| a new task appears in the list | F1 | Pass |
| importance is Medium by default | R4 | Pass |
| category is Work by default | R5 | Pass |
| a task created as High / Home shows High and Home on its card | menu C | Pass |
| Mark Done changes the button to Mark Undone | menu D | Pass |
| filtering by Home leaves exactly one card | menu E | Pass |
| deleting one of two same-title tasks leaves the other one | F2 | **FAIL** |

Every passing test was broken on purpose once (wrong expected value) and went red before being restored —
e.g. heading changed to `Daybreak Task List` → `expect(locator).toBeVisible() failed … element(s) not found`.

## Failure: delete removes every task with the same title
- **Steps:** add "Call mom" twice, click Delete on the first card.
- **Expected:** 1 task left. **Received:** 0.
- **Failed line:** `> 74 | await expect(page.locator('.task-item')).toHaveCount(1);`
- **Evidence:** ![screenshot](delete-duplicate.png) — page after the click: the form, the filters, and no task card at all.
  The run also kept `trace.zip`, `video.webm` and `error-context.md` in `test-results/`.

## Trace answers
1. **Cards before / after the Delete click:** 2 before, 0 after.
2. **Log of the last `toHaveCount(1)`:** 14 × locator resolved to 0 elements — unexpected value "0", retried for 5 s.
3. **Network:** only the page itself (HTML, CSS, JS). No request for the delete — the app has no backend; tasks live in browser state and localStorage.

## Root cause
`src/components/TaskList.tsx` (line 113) — the Delete button calls `onDeleteTask(task.title)`.
`src/App.tsx`, `handleDeleteTasks()` (lines 39–40) — `tasks.filter(task => task.title !== title)` removes **every** task with that title.
Two same-title tasks differ only by `task.id`, so the delete should pass and filter by the id.
Same defect as BUG-01 in `bug-reports.md` (Lab 9).
