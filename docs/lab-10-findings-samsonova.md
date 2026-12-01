# Lab 10 findings — Anastasia Samsonova

## My tests

| Test | Rule |
|---|---|
| the app loads and shows its heading | – |
| a new task appears in the list | – |
| the importance dropdown defaults to Medium | A |
| a High/Home task shows its importance and category | C |
| deleting one of two same-title tasks leaves the other | – (failing) |

## Failure: Delete removes every task with the same title

- **Steps:** add "Call mom" twice, click Delete on one.
- **Expected:** 1 task left.
- **Received:** 0.
- **Evidence:** see the attached screenshot `delete-duplicate.png` (or the trace in test-results).

## Root cause
The delete function removes tasks by title instead of by unique ID. 
When two tasks share the same title, both are deleted.