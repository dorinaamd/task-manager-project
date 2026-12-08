# Daybreak Tasks — Bug Reports

Student: Gurău Maxim, INFa-241 · Lab 9 · 8 December 2026

Observed in Chromium 159.0.8154.6 on Windows, against unchanged application source. Each scenario used fresh storage. Severity describes impact; priority describes suggested repair order.

## BUG-01

1. **Title:** Deleting one task deletes every task with the same title.
2. **Description:** Delete identifies tasks by their title instead of their unique ID, causing unintended removal of other entries.
3. **Preconditions:** Empty list, All categories; create two incomplete tasks titled `Call mom`, with notes `First task` and `Second task`.
4. **Steps to reproduce:** Confirm two cards; click Delete on the first card once.
5. **Expected result:** The second card remains; only the selected task is removed.
6. **Actual result:** Both cards disappear; card count changes from 2 to 0.
7. **Attachment/evidence:** [Before Delete](duplicate-before.png), [after Delete](tc01-failure.png); TC01 in the test plan.
8. **Severity:** High — unrelated task data disappears from the current list.
9. **Priority:** P1 — fix before depending on Delete for normal use.

Root-cause trace: `src/components/TaskList.tsx`, Delete button `onClick={() => onDeleteTask(task.title)}` → `onDeleteTask={handleDeleteTasks}` in `src/App.tsx` → `handleDeleteTasks(title)` executes `tasks.filter(task => task.title !== title)`. The compared value is **title**, shared by both tasks. Proposed repair: pass and compare the unique task ID. No repair was made in this lab.

## BUG-02

1. **Title:** Cancelling an edit completes an incomplete task.
2. **Description:** Cancel changes completion state even though the user discarded the edit.
3. **Preconditions:** Create incomplete `Prepare report`; its action reads Mark Done.
4. **Steps to reproduce:** Click Edit; change title to `Discard this change`; click Cancel.
5. **Expected result:** Original title and incomplete state remain unchanged.
6. **Actual result:** Original title remains, but the action changes to Mark Undone, indicating completion.
7. **Attachment/evidence:** [Task after Cancel](tc02-failure.png); TC02. TC16 confirms Cancel does not reverse an already completed task.
8. **Severity:** Medium — task status changes without user intent.
9. **Priority:** P1 — Cancel must preserve user data.

Root cause: the Cancel button's inline handler in `src/components/TaskList.tsx` calls `onToggleComplete(task.id)` when `!task.completed`. In `src/App.tsx`, `handleToggleComplete` inverts that task's completed value. Cancel should only leave editing mode.

## BUG-03

1. **Title:** Editing only the title clears the note and replaces importance and category.
2. **Description:** Saving a single-field edit overwrites untouched fields.
3. **Preconditions:** Create `Original title`, note `Keep this note`, importance High, category Home.
4. **Steps to reproduce:** Click Edit; replace only the title with `Updated title`; do not touch either dropdown; click Save Changes.
5. **Expected result:** Updated title with note `Keep this note`, High importance and Home category.
6. **Actual result:** Title updates, note becomes empty, importance becomes Low and category becomes Hobby.
7. **Attachment/evidence:** [Saved task](tc03-failure.png); TC03.
8. **Severity:** High — existing task data is overwritten.
9. **Priority:** P1 — basic editing should preserve untouched fields.

Root cause: `TaskList.handleEdit` initializes `editDescription` to empty, `editImportance` to Low and `editLabel` to Hobby rather than the task values. The dropdowns render `task.importance`/`task.label`, masking the different edit state. `handleSaveEdit` sends the edit state to `App.handleEditTask`, which replaces the task. Saving also hard-codes `completed: false`; that additional path was found in source but was not separately executed and is not included in the observed actual result above.

## BUG-04

1. **Title:** Create Task accepts an empty required title.
2. **Description:** R1 requires a title, but blank input creates a card.
3. **Preconditions:** Fresh empty list and untouched form.
4. **Steps to reproduce:** Leave title empty; click Create Task.
5. **Expected result:** Validation prevents creation and the list remains empty.
6. **Actual result:** One card is created with no title, Medium importance and Work category.
7. **Attachment/evidence:** [Blank-title card](tc06-failure.png); TC06.
8. **Severity:** Medium — invalid entries are accepted.
9. **Priority:** P2 — implement the required-field rule.

Root cause: `src/components/TaskForm.tsx`, `handleSubmit`, has no empty-title guard. The title input has no `required` attribute. The button changes its cursor class for an empty title but is not disabled.

## BUG-05

1. **Title:** Importance sorting uses alphabetical order instead of priority order.
2. **Description:** The displayed order contradicts Low to High and High to Low labels.
3. **Preconditions:** Create three tasks named Medium task, High task and Low task with corresponding importance; All categories.
4. **Steps to reproduce:** Select Priority: Low to High and read the card order; select Priority: High to Low and read again.
5. **Expected result:** Low, Medium, High; then High, Medium, Low.
6. **Actual result:** High, Low, Medium; then Medium, Low, High.
7. **Attachment/evidence:** [High to Low actual order](tc15-failure.png); TC15 records both directions.
8. **Severity:** Medium — users see misleading task priorities.
9. **Priority:** P2 — correct the importance comparison.

Root cause: `src/App.tsx`, the `filteredTasks.sort` comparator, calls `localeCompare` on the strings. An explicit rank such as Low=0, Medium=1, High=2 is needed to implement importance order.

## Review status

Product source was not changed. The teacher decides fixes and merges. The required review of a classmate PR with two line comments is **pending**: no target classmate PR was supplied, and no review is claimed.
