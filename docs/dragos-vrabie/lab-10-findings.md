# Lab 10 findings · Dragoș Vrabie

Spec file: `tests/dragos-vrabie.spec.ts` · Playwright 1.65.2 · Chromium (headless) · run on 08.12.2026

## My tests

| Test | Rule | Result |
|------|------|--------|
| the app loads and shows its heading | — | Pass |
| a new task appears in the list | — | Pass |
| the importance dropdown starts on Medium | R4 (menu A) | Pass |
| a High / Home task shows both values on its card | menu C | Pass |
| deleting one of two same-title tasks leaves the other | — | FAIL |

Run result: 4 passed, 1 failed.

## Each passing test was broken once on purpose

| Test | What I changed | Failure seen |
|------|----------------|--------------|
| heading | name `'Daybreak Tasks'` → `'Daybreak Task List'` | `toBeVisible()` failed, element(s) not found |
| new task | heading `'Buy milk'` → `'Buy bread'` | `toBeVisible()` failed, element(s) not found |
| R4 default | `toHaveValue('Medium')` → `'Low'` | Expected "Low", Received "Medium" |
| High / Home card | `'Category: Home'` → `'Category: Work'` | Expected substring "Category: Work", Received "…Category: Home…" |

Each one went green again after I undid the change.

## Failure: delete removes every task with the same title

- Steps: add "Call mom" twice, click Delete on the first card.
- Expected: 1 task left. Received: 0.
- Failed line: `> 49 | await expect(page.locator('.task-item')).toHaveCount(1);`
- Screenshot: the form and the filters are visible, and no task card is on the page.
- Evidence: ![screenshot](delete-duplicate.png)

### Trace

- Before the Delete click: 2 task cards. After the click: 0 task cards.
- Log of the last `toHaveCount(1)`: "locator resolved to 0 elements", "unexpected value "0"", repeated for 5000 ms.
- Network: 15 requests, all from the page load (`GET localhost:5173/…` and the Vite websocket). The Delete click sends nothing, because the app has no server and keeps its tasks in the browser.

### Root cause

- `src/components/TaskList.tsx`: the Delete button calls `onDeleteTask(task.title)`, so it sends the task's title.
- `src/App.tsx`, `handleDeleteTasks(title)`: `tasks.filter(task => task.title !== title)` removes every task with that title.
- Fix direction: pass `task.id` and filter on `task.id !== id`. Each task gets its own random id, but two tasks can share a title.
