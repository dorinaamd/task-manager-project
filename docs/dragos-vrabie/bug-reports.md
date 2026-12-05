# Bug reports — Daybreak Tasks

**Name:** Vrabie Dragoș · **Group:** TI-241 · **Build:** `main` @ `c011dae`, run with `npm run dev` on http://localhost:5173/ · **Browser:** Chrome 156, macOS · **Date:** 22.11.2026

My Lab 8 Test Plan ranks saucedemo.com features, not Daybreak Tasks features. So I ranked the six Daybreak features the same way (likelihood × impact) before testing, and tested in this order:

| Feature | Likelihood | Impact | Order | Why |
|---------|------------|--------|-------|-----|
| Delete a task | H | H | 1 | Data is lost and cannot be undone. |
| Edit a task | H | H | 2 | Touches every field of a task at once. |
| Add a task | M | H | 3 | Holds requirements 1–6; nothing works without it. |
| Mark complete / incomplete | M | M | 4 | Simple toggle, but other actions may change it. |
| Sort by importance | M | L | 5 | Wrong order costs time, not data. |
| Filter by category | L | L | 6 | Simple equality check. |

Severity = how bad the effect is for the user. Priority = how soon it should be fixed (P1 first).

---

## BUG-01 · Delete · Deleting one task also deletes every task with the same title

**Description:** two tasks have the same title. Delete on one of them removes both.

**Steps to reproduce:**
1. Add a task: title `Buy milk`, note `for breakfast`, Medium, Work
2. Add a task: title `Buy milk`, note `for the cake`, High, Home
3. Press **Delete** on the first card (`for the cake`)

**Expected:** only the card I pressed Delete on is removed; the `for breakfast` task stays.
**Actual:** both cards disappear; the task list is empty.

**Attachment:** [evidence/bug-01-before.png](evidence/bug-01-before.png), [evidence/bug-01-after.png](evidence/bug-01-after.png)

**Severity:** High, a task the user did not choose is lost, with no undo

**Priority:** P1, any repeated title (e.g. a daily "Gym") triggers it

**Root cause (from code):** `src/App.tsx`, `handleDeleteTasks()` (line 39) keeps only tasks whose **title** differs: `tasks.filter(task => task.title !== title)`. The Delete button passes `task.title`, not `task.id` (`TaskList.tsx` line 113). Every task with that title is removed. Fix: pass and compare `id`.

---

## BUG-02 · Edit · Saving an edit wipes the note and resets Importance to Low and Category to Hobby

**Description:** I change only the title and press Save Changes. The note, the importance and the category change too. While the edit form is open, the dropdowns still show the old values (High, Home), so the user cannot see it coming.

**Steps to reproduce:**
1. Add a task: title `Prepare report`, note `Q4 numbers`, High, Home
2. Press **Edit**. The note field is empty; the dropdowns show High and Home
3. Change the title to `Prepare final report`, do not touch anything else
4. Press **Save Changes**

**Expected:** `Prepare final report`, note `Q4 numbers`, Importance High, Category Home.
**Actual:** `Prepare final report`, no note, Importance **Low**, Category **Hobby**.

**Attachment:** [evidence/bug-02-edit-form.png](evidence/bug-02-edit-form.png), [evidence/bug-02-after.png](evidence/bug-02-after.png)

**Severity:** High, every edit silently changes data the user did not touch

**Priority:** P1, it happens on every edit, not in a corner case

**Root cause (from code):** `src/components/TaskList.tsx`, `handleEdit()` (lines 20–26) fills the edit state with fixed values, not the task's own: `setEditDescription('')`, `setEditImportance('Low')`, `setEditLabel('Hobby')`. The two dropdowns show `task.importance` / `task.label` (lines 63, 72), not the edit state, so the form hides this. `handleSaveEdit()` then saves the fixed values. It also always saves `completed: false` (line 35), so editing a completed task reopens it.

---

## BUG-03 · Edit · Cancel marks an open task as completed

**Description:** opening the edit form and pressing Cancel changes the task's completed state.

**Steps to reproduce:**
1. Add a task: title `Call the bank` (not completed; the button reads **Mark Done**)
2. Press **Edit**
3. Press **Cancel**

**Expected:** the task is unchanged and still not completed.
**Actual:** the task is now completed: grey card, the button reads **Mark Undone**.

**Attachment:** [evidence/bug-03-after-cancel.png](evidence/bug-03-after-cancel.png)

**Severity:** Medium, wrong status, but the user can switch it back

**Priority:** P2, Cancel should never change data

**Root cause (from code):** `src/components/TaskList.tsx`, the Cancel button's `onClick` (lines 88–93) calls `onToggleComplete(task.id)` when the task is not completed. Cancel should only call `setIsEditing(null)`.

---

## BUG-04 · Sort · "Priority: Low to High" shows High, Low, Medium

**Description:** the sort puts the importance values in alphabetical order, not in importance order. Both directions are wrong.

**Steps to reproduce:**
1. Add three tasks: `Task low` (Low), `Task medium` (Medium), `Task high` (High)
2. Keep the sort on **Priority: Low to High**
3. Switch to **Priority: High to Low**

**Expected:** Low → Medium → High, then High → Medium → Low.
**Actual:** High → Low → Medium, then Medium → Low → High.

**Attachment:** [evidence/bug-04-sort-low-to-high.png](evidence/bug-04-sort-low-to-high.png)

**Severity:** Medium, feature 6 does not work in either direction

**Priority:** P2, no data lost, but the feature is unusable

**Root cause (from code):** `src/App.tsx`, `sortedTasks` (lines 51–57) compares the importance **text** with `localeCompare`, which gives alphabetical order: High < Low < Medium. Fix: map Low/Medium/High to 1/2/3 and compare the numbers.

---

## BUG-05 · Add · A task with an empty title is created

**Description:** requirement 1 says the title is required. The form accepts an empty title.

**Steps to reproduce:**
1. Leave the title field empty
2. Press **Create Task**

**Expected:** no task is created, and a message says the title is required.
**Actual:** a card with no title is added (Importance: Medium, Category: Work).

**Attachment:** [evidence/bug-05-empty-title.png](evidence/bug-05-empty-title.png)

**Severity:** Medium, breaks requirement 1; empty cards are hard to identify

**Priority:** P2

**Root cause (from code):** `src/components/TaskForm.tsx`, `handleSubmit()` (line 19) builds and adds the task with no check on `title`. The only hint is a `cursor-not-allowed` class on the button; the click still submits.

---

## BUG-06 · Delete / Mark Done / Edit · Changes are lost after a page reload

**Description:** new tasks survive a reload, but deletes, Mark Done and edits do not. After a reload, deleted tasks come back. Persistence is not in the requirements; I expect it because the app already keeps added tasks.

**Steps to reproduce:**
1. Add `Water plants` and `Pay rent`
2. Press **Mark Done** on `Pay rent`
3. Press **Delete** on `Water plants`
4. Reload the page (F5)

**Expected:** only `Pay rent`, completed.
**Actual:** `Water plants` is back, and `Pay rent` is not completed.

**Attachment:** [evidence/bug-06-after-reload.png](evidence/bug-06-after-reload.png)

**Severity:** Medium, the user believes work is saved when it is not

**Priority:** P2, confirm the expected behaviour with the product owner first (open question)

**Root cause (from code):** `src/App.tsx`, only `handleAddTask()` (line 30) calls `localStorage.setItem`. `handleDeleteTasks()`, `handleToggleComplete()` and `handleEditTask()` change the state but never save it. On reload, the old list from `localStorage` comes back.

---

## BUG-07 · Edit · An edited title is not capitalised

**Description:** requirement 6 says the title starts with a capital letter. This is true on Add, not on Edit.

**Steps to reproduce:**
1. Add a task `Read book`
2. Press **Edit**, change the title to `read two books`
3. Press **Save Changes**

**Expected:** `Read two books`.
**Actual:** `read two books`.

**Attachment:** none; the card text is quoted under Actual

**Severity:** Low, cosmetic, but it breaks requirement 6

**Priority:** P3

**Root cause (from code):** `src/components/TaskList.tsx`, `handleSaveEdit()` (line 28) saves `editTitle` as typed. Only `TaskForm.tsx` calls `capitalize()` (line 24), so the rule applies on Add only.

---

## Open questions

- Should tasks survive a page reload (BUG-06)? The requirements do not say.
- Should two tasks be allowed to have the same title? If not, Add should block it (related to BUG-01).
- Does requirement 1 also mean a title of only spaces is invalid?
