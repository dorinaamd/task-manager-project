# Bug reports — Daybreak Tasks

The reports below were reproduced in the local browser. Attachments were not captured; the steps and observed UI state are recorded here.

## BUG-01 · Delete · Deleting one duplicate-title task removes both

**ID:** BUG-01  
**Summary:** Deleting one task also removes every other task with the same title.  
**Description:** When two distinct tasks share a title, deleting either one removes both from the list.  
**Steps to reproduce:**
1. Create a task titled `Duplicate task`.
2. Create a second task with the exact same title.
3. Click `Delete` on one of the tasks.
**Expected:** Only the selected task is removed; the other remains visible.  
**Actual:** Both tasks disappear.  
**Attachment:** None; reproduced in the local browser.  
**Severity:** High — a single delete action can permanently remove multiple tasks.  
**Priority:** P1 — fix before relying on delete for normal task management.

**Root cause (from code):** `src/components/TaskList.tsx`, Delete button handler passes `task.title`; `src/App.tsx`, `handleDeleteTasks` filters out every task whose title matches. The deletion targets a non-unique title instead of the selected task's unique ID.

## BUG-02 · Edit · Cancel marks an incomplete task complete

**ID:** BUG-02  
**Summary:** Clicking `Cancel` during an edit changes the task's completion state.  
**Description:** Cancel should discard the edit session, but it toggles an incomplete task to completed.  
**Steps to reproduce:**
1. Create a task and confirm its button says `Mark Done`.
2. Click `Edit`.
3. Click `Cancel` without changing or saving anything.
**Expected:** The task remains incomplete and its button still says `Mark Done`.  
**Actual:** The task becomes completed and its button says `Mark Undone`.  
**Attachment:** None; reproduced in the local browser.  
**Severity:** Medium — an unintended state change can hide or misrepresent unfinished work.  
**Priority:** P2 — fix in the edit/cancel flow.

**Root cause (from code):** `src/components/TaskList.tsx`, Cancel button handler checks `!task.completed` and then calls `onToggleComplete(task.id)`. The cancel action therefore invokes the completion toggle.

## BUG-03 · Edit · Saving a title change resets importance and category

**ID:** BUG-03  
**Summary:** Saving an edit without changing the dropdowns replaces the task's importance and category with defaults.  
**Description:** Editing a task with Medium importance and Work category, then changing only its title, saves it with Low importance and Hobby category.  
**Steps to reproduce:**
1. Create a task titled `Cancel test` with the default Medium importance and Work category.
2. Click `Edit`.
3. Change only the title to `Renamed task`.
4. Click `Save Changes`.
**Expected:** The task title changes; importance remains Medium and category remains Work.  
**Actual:** The title changes, but importance becomes Low and category becomes Hobby.  
**Attachment:** None; reproduced in the local browser.  
**Severity:** High — routine edits silently change task metadata.  
**Priority:** P1 — fix before users rely on edit to preserve task details.

**Root cause (from code):** `src/components/TaskList.tsx`, `handleEdit` initializes `editImportance` to `Low` and `editLabel` to `Hobby`; the dropdowns display `task.importance` and `task.label` rather than those edit-state values. `handleSaveEdit` then saves the unchanged default state, so the visible original selections do not match the values submitted.

## BUG-04 · Create · A task can be created with an empty title

**ID:** BUG-04  
**Summary:** Submitting the form with no title creates a blank task.  
**Description:** The README requires a title, but the form accepts an empty value and adds a task whose title is blank.  
**Steps to reproduce:**
1. Leave the title field empty.
2. Click `Create Task`.
**Expected:** No task is added; the form requires a title or explains the validation error.  
**Actual:** A new task appears with no visible title.  
**Attachment:** None; reproduced in the local browser.  
**Severity:** Medium — users can create unusable, indistinguishable task entries.  
**Priority:** P2 — implement the required-title validation.

**Root cause (from code):** `src/components/TaskForm.tsx`, `handleSubmit` creates a task without checking `title`; `capitalize('')` still returns an empty string. The button only receives a `cursor-not-allowed` CSS class when the title is empty; it is not actually disabled.
