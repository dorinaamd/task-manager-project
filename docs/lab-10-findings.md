# Lab 10 findings

## My tests
| Test | Rule |
| :--- | :--- |
| the app loads and shows its heading | – |
| a new task appears in the list | – |
| a task can be marked as done | D |
| a task can be edited | C |
| task has default importance Medium | A |
| deleting one of two same-title tasks leaves the other | – (failing) |

## Failure: delete removes every task with the same title
- **Steps:** add "Call mom" twice, click Delete on one.
- **Expected:** 1 task left. **Received:** 0.
- **Evidence:** ![screenshot](delete-duplicate.png)
- **Root cause:** TaskList.tsx passes `task.title`; App.tsx filters by `task.title`. It should use a unique `id`.![alt text](image.png)