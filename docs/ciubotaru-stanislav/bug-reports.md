# Bug reports — Daybreak Tasks

**Tester:** Ciubotaru Stanislav · **Group:** TI-241 · **Build:** `main` @ ac3f456, run locally on http://localhost:5173/ (Chromium)
Order of testing follows the risk order of my Test Plan: Delete → Edit → Add → Filter/Sort → Complete → Persistence.

---

## BUG-01 · Task list · Deleting one task deletes every task with the same title

**Description:** when two tasks have the same title, pressing Delete on one of them removes both.

**Steps to reproduce:**
1. Open the app with an empty list (localStorage cleared).
2. Create task "Buy milk", Importance High, Category Home.
3. Create task "Buy milk", Importance Low, Category Work.
4. Press **Delete** on the first card.

**Expected:** only the first card is removed; the "Buy milk / Low / Work" card stays (feature 2 — *Delete a task*, singular).
**Actual:** both cards disappear; the list is empty.
**Attachment:** `02_dup_before.png`, `03_dup_after.png`
**Severity:** High — silent data loss, no confirmation and no undo.
**Priority:** P1 — duplicate titles are common ("Call mom", "Gym"), any user can lose tasks.

**Root cause (from code):** `TaskList.tsx` line 113 calls `onDeleteTask(task.title)` — the title, not the id.
In `App.tsx`, `handleDeleteTasks()` (lines 39–40) keeps only `tasks.filter(task => task.title !== title)`, so every task with that title is removed.
Fix direction: pass and filter by `task.id`.

---

## BUG-02 · Edit · Saving after changing only the title resets Description, Importance and Category

**Description:** editing only the title silently changes the other fields of the task.

**Steps to reproduce:**
1. Create task "report", description "Send to the teacher", Importance **High**, Category **Social**.
2. Press **Edit**. The form shows Importance High and Category Social; the Description box is empty.
3. Change only the title to "Report v2". Do not touch the dropdowns.
4. Press **Save Changes**.

**Expected:** title becomes "Report v2"; description, High and Social are kept.
**Actual:** description is gone, Importance is **Low**, Category is **Hobby**.
**Attachment:** `04_edit_before.png`, `05_edit_form.png`, `06_edit_after.png`
**Severity:** High — data changed without the user asking; the form shows values different from what will be saved.
**Priority:** P1 — every edit corrupts the task.

**Root cause (from code):** `TaskList.tsx`, `handleEdit()` (lines 23–25) sets `setEditDescription('')`, `setEditImportance('Low')`, `setEditLabel('Hobby')` instead of copying them from `task`.
The dropdowns are bound to `value={task.importance}` / `value={task.label}` (lines 63, 72), so the screen shows the old values while the state holds Low/Hobby.
`handleSaveEdit()` also hard-codes `completed: false` (line 35), so editing a completed task makes it active again.

---

## BUG-03 · Edit · Pressing Cancel marks an active task as done

**Steps to reproduce:**
1. Create task "Call mom" (active, button shows "Mark Done").
2. Press **Edit**, then **Cancel**.

**Expected:** nothing changes — Cancel means "leave the task as it was".
**Actual:** the task becomes completed (button now shows "Mark Undone", grey card).
**Attachment:** `07_cancel_after.png`
**Severity:** Medium — wrong state, but visible and reversible.
**Priority:** P2.

**Root cause (from code):** `TaskList.tsx`, Cancel `onClick` (lines 88–92): `if (!task.completed) { onToggleComplete(task.id) }` — Cancel toggles completion.

---

## BUG-04 · Add task · A task with an empty title can be created

**Steps to reproduce:** 1. Leave the title empty. 2. Press **Create Task**.
**Expected:** rejected — requirement 1: *Title and Importance are required*.
**Actual:** an empty card is added (only "Importance: Medium · Category: Work").
**Attachment:** `08_empty_title.png`
**Severity:** Medium · **Priority:** P2 — breaks a written requirement.
**Root cause (from code):** `TaskForm.tsx`, `handleSubmit()` (line 19) creates the task without checking `title`; the button only gets `cursor-not-allowed`, it is not disabled.

---

## BUG-05 · Sort · "Priority: Low to High" shows High, Low, Medium

**Steps to reproduce:** 1. Create "A low" (Low), "B medium" (Medium), "C high" (High). 2. Sort is "Priority: Low to High".
**Expected:** Low, Medium, High. **Actual:** High, Low, Medium ("High to Low" gives Medium, Low, High).
**Attachment:** `09_sort_asc.png`
**Severity:** Medium · **Priority:** P2 — feature 6 does not work.
**Root cause (from code):** `App.tsx` lines 53/55 sort with `a.importance.localeCompare(b.importance)` — alphabetical order of the words, not the importance rank.

---

## BUG-06 · Persistence · Deleted tasks come back and completion is lost after reload

**Steps to reproduce:** 1. Create "Keep me" and "Delete me". 2. Delete "Delete me", mark "Keep me" as done. 3. Reload (F5).
**Expected:** only "Keep me", completed. **Actual:** both tasks are back and both are active.
**Attachment:** `10_reload.png`
**Severity:** High · **Priority:** P2.
**Root cause (from code):** only `handleAddTask()` writes `localStorage.setItem` (`App.tsx` line 30); delete, toggle and edit change state only.

---

## BUG-07 · Add task · Title starting with spaces is not capitalized

**Steps:** create "   spaces first". **Expected:** title starts with a capital letter (requirement 6). **Actual:** shown as "spaces first".
**Severity:** Low · **Priority:** P3.
**Root cause (from code):** `TaskForm.tsx`, `capitalize()` (lines 15–16) upper-cases `charAt(0)`, which is a space; the title is not trimmed.
