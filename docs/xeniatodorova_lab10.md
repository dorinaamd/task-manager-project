# Lab 10 findings

## My tests
| Test | Rule | Result |
| :--- | :--- | :--- |
| the app loads and shows its heading | - | Pass |
| a new task appears in the list | - | Pass |
| R4: Importance defaults to Medium | R4 | Pass |
| R5: Task can be marked as done | R5 | Pass |
| deleting one of two same-title tasks leaves the other | - | **FAIL** |

## Failure: delete removes every task with the same title
- **Steps:** Add "Call mom" twice, click Delete on one.
- **Expected:** 1 task left. **Received:** 0.
- **Evidence:** ![screenshot](delete-duplicate.png)
- **Root cause:** `TaskList.tsx` passes `task.title` to `onDeleteTask`; `TaskManager.tsx` filters by `task.title`. Since titles are not unique, both tasks are removed.

## Trace Answers
1. Before click: 2 cards. After click: 0 cards.
2. The log says `Expected: 1, Received: 0`.
3. No network request. The app is client-side only, so the bug is in the React logic.