# Lab 10 findings

**Author:** Alexandru Cucobco  
**Spec file:** `tests/alexandru-cucobco.spec.ts`  
**Command:** `npx playwright test tests/alexandru-cucobco.spec.ts` (Playwright `1.65.1`, Chromium / Desktop Chrome)

---

## My tests

| Test | Rule | Result |
|------|------|--------|
| `the app loads and shows its heading` | — (App smoke check) | Pass |
| `a new task appears in the list` | Feature 1 (Add a task) | Pass |
| `creating a High importance Home task shows both values on its card` | R1, R4 & R5 · Menu C (Custom Importance & Category) | Pass |
| `clicking Mark Done changes the task button to Mark Undone` | R3 & Feature 4 · Menu D (Mark complete / incomplete) | Pass |
| `deleting one of two same-title tasks leaves the other` | Feature 2 (Delete a task) | **FAIL** |

### Intentional break-and-restore check (Step 2d & Step 5)

Before trusting the four passing tests, each one was intentionally mutated once to verify that its assertion genuinely fails when the expected condition is not met:

1. **Test 1 (`the app loads and shows its heading`):** Changed `'Daybreak Tasks'` to `'Daybreak Task List'` — failed with `Error: element(s) not found` on `getByRole('heading', { name: 'Daybreak Task List' })`, then restored.
2. **Test 2 (`a new task appears in the list`):** Asserted heading `'Buy bread'` after creating `'Buy milk'` — timed out waiting for the non-existent heading, then restored.
3. **Test 3 (`creating a High importance Home task shows both values on its card`):** Asserted `'Importance: Low'` after selecting `'High'` — failed because the card text contained `'Importance: High'`, then restored.
4. **Test 4 (`clicking Mark Done changes the task button to Mark Undone`):** Asserted button `'Mark Done'` remained visible after clicking it — failed because the button label had switched to `'Mark Undone'`, then restored.

---

## Failure: delete removes every task with the same title

- **Steps:**
  1. Open `http://localhost:5173/`.
  2. Fill `"Call mom"` into `What do you need to do?` and click `Create Task` twice in a loop.
  3. Confirm setup: `await expect(page.locator('.task-item')).toHaveCount(2)` passes (`2` cards rendered).
  4. Click `Delete` inside only the first card (`page.locator('.task-item').first().getByRole('button', { name: 'Delete' }).click()`).
  5. Assert that the second card remains: `await expect(page.locator('.task-item')).toHaveCount(1)`.
- **Which assertion failed (Step 7.1):**
  ```ts
  > 61 |   await expect(page.locator('.task-item')).toHaveCount(1);
       |                                            ^
  ```
- **Expected and received (Step 7.2):**
  - **Expected:** `1`
  - **Received:** `0`
- **What the screenshot shows (Step 7.3):**
  After creating two `"Call mom"` tasks and clicking `Delete` on the first card only, the page displays the Daybreak Tasks form and category/priority filter dropdowns with a completely empty task list underneath (`0` task cards left on screen).

  ![screenshot](delete-duplicate.png)

- **Observations from `error-context.md` & HTML report:**
  - `test.use({ screenshot: 'only-on-failure', trace: 'retain-on-failure', video: 'retain-on-failure' })` generated `test-failed-1.png`, `trace.zip`, `video.webm`, and `error-context.md` inside `test-results/alexandru-cucobco-deleting-50a7f-itle-tasks-leaves-the-other-chromium/`, while leaving zero artifacts for the four passing tests.
  - The accessibility tree snapshot in `error-context.md` shows the `banner` (`heading "Daybreak Tasks" [level=1]`), the `main` task form (`textbox "What do you need to do?"` reset to empty, `Importance` set to `"Medium"`, `Category` set to `"Work"`, `button "Create Task"`), and the two filter/sort comboboxes (`"All categories"` and `"Priority: Low to High"`), with **no task headings or `.task-item` containers** remaining in the DOM after the click.

---

## Trace investigation (Step 8)

1. **How many task cards are on the page Before the `Delete` click? And After?**
   - **Before:** **2** task cards (both titled `"Call mom"`, with `Importance: Medium` and `Category: Work`).
   - **After:** **0** task cards — clicking `Delete` on the first card wiped both cards from the page in the same render frame.

2. **What does the Log say about the final `toHaveCount(1)`?**
   - Playwright logged `Expect "toHaveCount" locator('.task-item') with timeout 5000ms` followed by `waiting for locator('.task-item')`, and retried **14 times** across the 5-second timeout window. Every single poll reported `locator resolved to 0 elements` and `unexpected value "0"` before failing with `Expected: 1` / `Received: 0`.

3. **Does the Network tab show a request for the delete? What does that tell you about this app?**
   - **No.** The trace records **15 requests** during initial page load (`GET http://localhost:5173/`, `src/main.tsx`, `src/App.tsx`, `src/components/TaskForm.tsx`, `src/components/TaskList.tsx`, `src/interfaces/Task.ts`, `src/index.css`, Vite/React dev modules, and the `ws://localhost:5173/` HMR WebSocket `101`), and **0 network requests** when creating or deleting tasks.
   - This proves Daybreak Tasks has **no backend server or REST API**: all task state is stored purely in the browser (React component state via `useState` in `src/App.tsx`, plus `localStorage` on task creation). Notice also that `src/components/TaskManager.tsx` is never fetched by the browser because `src/main.tsx` mounts `<App />` (`src/App.tsx`) directly.

---

## Root cause in `src/` (Step 8)

Tracing `onDeleteTask` across the codebase pinpoints the exact two-line defect in the active component tree (`src/main.tsx` -> `src/App.tsx` -> `src/components/TaskList.tsx`):

1. **Caller — `src/components/TaskList.tsx` (prop type at line 7, `Delete` button at line 113):**
   ```tsx
   // Line 7 (TaskListProps):
   onDeleteTask: (title: string) => void;

   // Lines 112–117:
   <button
       onClick={() => onDeleteTask(task.title)}
       className="py-1 px-2 text-xs bg-rose-500 hover:bg-rose-600 text-white rounded-md"
   >
       Delete
   </button>
   ```
   When the user clicks `Delete` on a card, `TaskList` passes `task.title` (`"Call mom"`) instead of the task's unique identifier `task.id`.

2. **Handler — `src/App.tsx` (`handleDeleteTasks` at lines 39–41, passed on line 85):**
   ```tsx
   const handleDeleteTasks = (title: string) => {
     setTasks(tasks.filter(task => task.title !== title));
   }
   ```
   `handleDeleteTasks` filters the `tasks` array by keeping only elements where `task.title !== title`. Whenever two or more tasks share the same `title`, `task.title !== "Call mom"` evaluates to `false` for **all** of them, deleting every matching task at once instead of only the clicked card.

3. **Why a unique key already exists & recommended fix:**
   - Every task created in `src/components/TaskForm.tsx` (line 23) already receives a distinct `id` (`id: Math.random().toString(36).substr(2, 9)`), which `handleToggleComplete(id: string)` (`src/App.tsx`, lines 33–37) uses properly (`task.id === id`).
   - **Fix:** Change `onDeleteTask` in `TaskListProps` (`src/components/TaskList.tsx`, line 7) to `(id: string) => void`, pass `task.id` in `onClick={() => onDeleteTask(task.id)}` (line 113), and update `handleDeleteTasks(id: string)` in `src/App.tsx` (lines 39–41) to `tasks.filter(task => task.id !== id)` (also syncing `localStorage.setItem('tasks', JSON.stringify(updatedTasks))` so deletions persist on reload).
   - *(Note: `src/components/TaskManager.tsx` lines 20–22 has an identical `deleteTask(title)` implementation, but `TaskManager` is unmounted dead code.)*
