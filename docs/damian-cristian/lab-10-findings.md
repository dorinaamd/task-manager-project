# Lab 10 findings - Damian Cristian (TI-241)

Playwright tests: `tests/damian-cristian.spec.ts`
Config: `playwright.config.ts` (starts `npm run dev` on port 5173, Chromium only)
Run: `npx playwright test`

## Test results

| # | Test | Feature / rule | Result |
| :-- | :--- | :--- | :--- |
| 1 | app opens with the Daybreak Tasks header and an empty list | smoke | Pass |
| 2 | F1: a created task shows its title, importance and category | F1 | Pass |
| 3 | R3/R4/R5: a task created with untouched fields is Medium, Work and not completed | R3, R4, R5 | Pass |
| 4 | R1: an empty title must not create a task | R1 | **FAIL** |
| 5 | R6: the first letter of the title is capitalized | R6 | Pass |
| 6 | F4: Mark Done / Mark Undone toggles the task state | F4 | Pass |
| 7 | F5: filtering by category shows only matching tasks | F5 | Pass |
| 8 | F6: "Priority: Low to High" orders tasks Low, Medium, High | F6 | **FAIL** |
| 9 | F1: created tasks are still listed after a page reload | F1 | Pass |
| 10 | F2: deleting one of two tasks with the same title keeps the other | F2 | **FAIL** |

Summary of the run: `3 failed, 7 passed`. The results were the same on three runs in a row, so the failures are not flaky. Each failure comes from a bug in the app, explained below.

## Failure 1 - a task with an empty title is created (R1)

- **Steps**: Open the app. Leave the title field empty. Click **Create Task**.
- **Expected**: No task is created (`.task-item` count = `0`), because R1 says the title is required.
- **Received**: `1`. A card with no title appears (only "Importance: Medium" and "Category: Work").
- **Evidence**:

  ![empty title creates a task](empty-title.png)

- **Root cause**: `src/components/TaskForm.tsx`, `handleSubmit` (lines 19-31), builds the task and calls `onAddTask(newTask)` without checking `title`. The input (lines 41-47) has no `required` attribute, and the submit button (lines 81-87) is never disabled. It only gets the `cursor-not-allowed` class when the title is empty (line 84), so it looks blocked but still submits.

## Failure 2 - "Priority: Low to High" sorts alphabetically (F6)

- **Steps**: Create "Medium task" (Medium), "High task" (High), "Low task" (Low). Keep the sort on **Priority: Low to High**.
- **Expected**: Order `Low task`, `Medium task`, `High task`.
- **Received**: Order `High task`, `Low task`, `Medium task`.
- **Evidence**:

  ![sort order is alphabetical](sort-low-to-high.png)

- **Root cause**: `src/App.tsx`, lines 51-57, sorts with `a.importance.localeCompare(b.importance)` (line 53). This compares the words "High", "Low" and "Medium" as text, so the order is alphabetical (H < L < M), not by priority. "High to Low" (line 55) is wrong too: it gives Medium, Low, High. The sort needs a rank for each level, for example `{ Low: 1, Medium: 2, High: 3 }`.

## Failure 3 - deleting one task deletes every task with the same title (F2)

- **Steps**: Create "Go jogging" (Hobby) and "Go jogging" (Work). Click **Delete** on the first card.
- **Expected**: One task is left (`.task-item` count = `1`).
- **Received**: `0`. Both tasks are gone.
- **Evidence**:

  ![both same-title tasks deleted](delete-same-title.png)

- **Root cause**: `src/components/TaskList.tsx`, line 113, calls `onDeleteTask(task.title)`, so it sends the title instead of the unique `task.id`. Then `src/App.tsx`, `handleDeleteTasks` (lines 39-41), removes every task whose title matches: `tasks.filter(task => task.title !== title)`. Titles are not unique, so both tasks are removed. The delete should use `task.id`, the same way `handleToggleComplete` does (line 35).
