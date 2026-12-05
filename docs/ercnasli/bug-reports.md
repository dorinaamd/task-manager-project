## BUG-01 · Edit · Editing the title resets Importance and Category

**Description:** When editing only the title of an existing task, the task's Importance and Category revert to their default or random values, losing the values the user set at creation.

**Steps to reproduce:**
1. Add a task: title "Buy milk", Importance = High, Category = Home.
2. Click Edit on that task.
3. Change title to "Buy oat milk", leave dropdowns untouched.
4. Click Save.

**Expected:** Task title changes; Importance stays High; Category stays Home.
**Actual:** Task title changes; Importance and Category are reset to different values (e.g., Low / Hobby).
**Severity:** High (silent data loss on a core action).
**Priority:** P1 (directly violates requirements 4 and 5 of README).

## BUG-02 · Edit · Clicking "Cancel" marks the task as completed

**Description:** When a user clicks "Edit" on a task and then decides to cancel the operation by clicking "Cancel", the task's state unexpectedly toggles to "completed" (or "incomplete" if it was already completed).

**Steps to reproduce:**
1. Add a new task (e.g., "Buy milk").
2. Click the "Edit" button on that task.
3. Do not change any fields.
4. Click the "Cancel" button.

**Expected:** The edit form closes, and the task remains unchanged.
**Actual:** The edit form closes, but the task's completion status is toggled (the button changes from "Mark Done" to "Mark Undone").
**Severity:** High (unintended state change on a core action).
**Priority:** P1 (violates requirement 3 - completeness should only change via explicit action).

## Root Cause Analysis (Code Level)

**BUG-01 Root Cause:** In `src/components/TaskList.tsx` (or related Edit component), the save handler builds the updated task object from scratch using default values instead of spreading the original task object (e.g., `{...task, title: newTitle}`). This overwrites the Importance and Category fields.

**BUG-02 Root Cause:** In `src/components/TaskList.tsx` at line 107, the toggle button correctly calls `onToggleComplete(task.id)`. However, the `handleEdit` or Cancel function mistakenly invokes `onToggleComplete` as well, causing the task's completion state to toggle when the user clicks Cancel.