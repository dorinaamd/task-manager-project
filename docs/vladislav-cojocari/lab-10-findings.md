# Lab 10 findings — Vladislav Cojocari

Spec file: [`tests/vladislav-cojocari.spec.ts`](../../tests/vladislav-cojocari.spec.ts) · Playwright 1.65.2

## My tests

| Test                                                        | Rule | Result |
|-------------------------------------------------------------|------|--------|
| the app loads and shows its heading                         | —    | Pass   |
| a new task appears in the list                              | —    | Pass   |
| the importance dropdown defaults to Medium                  | R4   | Pass   |
| a task created with High and Home shows both on its card    | C    | Pass   |
| deleting one of two same-title tasks leaves the other       | —    | FAIL   |

Run: `npx playwright test tests/vladislav-cojocari.spec.ts` → **4 passed, 1 failed**.

![HTML report](html-report.png)

### Every passing test was broken once on purpose

| Test | What I changed | Failure I saw |
|------|----------------|---------------|
| heading | `'Daybreak Tasks'` → `'Daybreak Task List'` | `toBeVisible() failed` · `Expected: visible` · element(s) not found |
| new task | `'Buy milk'` → `'Buy bread'` in the assertion | `toBeVisible() failed` · heading "Buy bread" not found |
| R4 | `toHaveValue('Medium')` → `toHaveValue('High')` | `Expected: "High"` · `Received: "Medium"` |
| High + Home | `'Category: Home'` → `'Category: Work'` | `Expected substring: "Category: Work"` · `Received: "…Category: Home…"` |

Each one turned green again after I undid the change.

## Failure: delete removes every task with the same title

- **Failed assertion:** `> 49 |   await expect(page.locator('.task-item')).toHaveCount(1);`
- **Steps:** add "Call mom" twice, click Delete on the first card.
- **Expected:** 1 task left. **Received:** 0.
- **Screenshot:** the page after the click on Delete — the form is there, but no task card is left.

![screenshot](delete-duplicate.png)

### What the trace shows

![trace at the Delete click](trace-delete-click.png)

- **Before the Delete click:** 2 task cards ("Call mom", "Call mom"). **After:** 0 cards.
- **Log of the final `toHaveCount(1)`:** `locator resolved to 0 elements` · `unexpected value "0"`, retried for 5 s.
- **Network:** only the 16 requests that load the app (`localhost:5173`, `main.tsx`, `App.tsx`, …). There is **no request for the delete**: the app has no server and keeps the tasks in the browser (`localStorage`).

![trace network tab](trace-network.png)

### Root cause

- `src/components/TaskList.tsx`, line 113: the Delete button calls `onDeleteTask(task.title)` — it passes the **title**, not the id.
- `src/App.tsx`, `handleDeleteTasks` (line 39–40): `setTasks(tasks.filter(task => task.title !== title))` — it removes **every** task whose title matches.
- Two tasks with the same title are therefore deleted together. Each task already has a unique `id` (it is used by `handleEditTask`); Delete should pass `task.id` and filter on `task.id`.

![HTML report, failed test](html-report-failed-test.png)
