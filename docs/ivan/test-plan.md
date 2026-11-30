# Test Plan — Daybreak Tasks

## Test setup

1. Run `npm install` once, then `npm run dev` from the repository root.
2. Open the Vite address shown in the terminal (`http://127.0.0.1:5173/` in this run).
3. Use unique titles for ordinary checks. Create duplicate titles only for TP-05.
4. Record the result before reloading; the app uses browser storage and some state handlers may not persist changes.

## Cases, risks, and execution

| ID | Feature / risk | Steps | Expected result | Result |
|---|---|---|---|---|
| TP-01 | Add a task / Medium | Create a title beginning with a capital letter; leave the default controls unchanged | A task is added with `completed=false`, `importance=Medium`, and `label=Work`; description may be empty | Passed: task was added with Medium and Work |
| TP-02 | Required title and title casing / Medium | Submit with an empty title; then try a lower-case title | Empty title is not added; a valid title begins with a capital letter or receives clear validation | Failed: an empty task was added; passed: a lower-case title was capitalized automatically |
| TP-03 | Edit / High | Create a task with description, High importance, and Social category; edit only its title and save | New title is shown; untouched fields and completion state are preserved | Failed: saving an edit reset importance to Low and category to Hobby in the reproduced run; description is initialized empty in the edit form |
| TP-04 | Cancel edit / High | Create an incomplete task, select Edit, then Cancel without saving | The task remains incomplete and unchanged | Failed: the task became complete and the control changed to `Mark Undone` |
| TP-05 | Delete duplicate titles / High | Create two tasks with exactly the same title; delete one | Only the selected task is removed | Failed: both matching tasks disappeared |
| TP-06 | Complete and undo / Medium | Toggle a task to complete, then toggle it back | Each action changes only that task; the second action restores the incomplete state | Not run independently |
| TP-07 | Filter category / Medium | Create tasks in Work and Social; select Work, then All categories | Work shows only Work tasks; All restores both | Not run |
| TP-08 | Sort importance / Medium | Create Low, Medium, and High tasks; use both sort options | All tasks remain present and follow the selected ordering consistently | Not run; README does not specify which direction is the default |

## Execution notes

- `npm install` completed successfully; the local Vite app loaded in the browser.
- The first run's temporary tasks were created only in the local browser profile. No application source was changed for this lab.
- Reproduced failures are detailed in `bug-reports.md`; source tracing is included for the Cancel and duplicate-delete failures.
