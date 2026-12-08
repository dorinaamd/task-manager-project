# Daybreak Tasks — Test Plan

Student: Gurău Maxim, INFa-241 · Lab 9 · 8 December 2026

## Five-line plan

1. Start the app and use fresh browser storage for each case.
2. Test duplicate-title deletion and Edit/Cancel first.
3. Check Add, R1–R6, completion, category filtering and importance ordering.
4. Capture actual failures and trace their handlers in the current source.
5. Submit results and evidence, keeping unresolved product defects visible.

Requirements: R1 Title/Importance required; R2 Description/Category optional; R3 incomplete by default; R4 Medium importance by default; R5 Work category by default; R6 initial capital letter. Category is interpreted as requiring no user selection; whether an explicitly empty category should be possible needs clarification.

Risk order: TC01–TC04 (Delete/Edit), TC05–TC12 (Add and R1–R6), TC13 (completion), TC15 (sort), TC14 (filter), TC16 (completed-task Cancel). All cases started as Not run; the statuses below reflect actual browser execution, not source inspection alone.

Common setup: open the app in a fresh browser context, with an empty list, All categories and Low to High sorting. To add a task, enter its title/note, select stated values and press Create Task. Unless specified, use Medium/Work. Each row is independent.

| ID | Feature/requirement | Steps and test data | Expected result | Actual result | Status |
| --- | --- | --- | --- | --- | --- |
| TC01 | Delete; duplicate titles | Add `Call mom` twice, with notes `First task` and `Second task`; delete the first. | Exactly the second task remains. | Both tasks disappear. BUG-01. | Fail |
| TC02 | Edit/Cancel | Add `Prepare report`; Edit; change title to `Discard this change`; Cancel. | Original title and incomplete state remain. | Title is unchanged, but button becomes Mark Undone. BUG-02. | Fail |
| TC03 | Edit one field | Add `Original title`, note `Keep this note`, High/Home; Edit; change only title to `Updated title`; Save Changes. | New title, original note, High/Home and incomplete state. | Note is empty, importance Low and category Hobby. BUG-03. | Fail |
| TC04 | Delete unique title | Add `First task` and `Second task`; delete `First task`. | Only `Second task` remains. | One task remains with the second title. | Pass |
| TC05 | Add | Add `Read chapter`, note `Pages 1-10`, High/Home. | One task shows all entered values. | Title, note, High and Home are present. | Pass |
| TC06 | Add/R1 | Leave title empty; click Create Task. | No task is created. | One blank-title card is created. BUG-04. | Fail |
| TC07 | R1 Importance | Inspect importance choices; create `Required importance`. | Only nonempty Low/Medium/High choices; saved importance is nonempty. | Choices are Low/Medium/High; saved Medium. | Pass |
| TC08 | R2 optional fields | Enter only `Optional fields`; submit without touching the note/category. | Creation succeeds with empty description and default category. | One task, empty note, Work category. | Pass |
| TC09 | R3 | Add `Incomplete task`. | Initial state incomplete, action Mark Done. | Mark Done is visible. | Pass |
| TC10 | R4 | Check initial importance; add `Default importance`. | Initial and saved importance Medium. | Both are Medium. | Pass |
| TC11 | R5 | Check initial category; add `Default category`. | Initial and saved category Work. | Both are Work. | Pass |
| TC12 | R6 | Add lowercase title `call mom`. | Saved title `Call mom`. | `Call mom` is displayed. | Pass |
| TC13 | Complete/Incomplete | Add `Toggle task`; Mark Done; Mark Undone. | Action changes to Mark Undone, then Mark Done. | Both transitions work. | Pass |
| TC14 | Filter | Add `Office task` in Work and `Home task` in Home; select Home, then All categories. | Only Home task, then both tasks. | Counts 1 then 2, correct Home title. | Pass |
| TC15 | Sort | Add Medium task, High task, Low task with matching importance; inspect Low to High; choose High to Low. | Low/Medium/High, then High/Medium/Low. | High/Low/Medium, then Medium/Low/High. BUG-05. | Fail |
| TC16 | Cancel completed task | Add `Completed task`; Mark Done; Edit; Cancel. | Task remains completed. | Mark Undone remains visible. | Pass |

## Execution record

Executed on 8 December 2026 with Chromium 159.0.8154.6 and isolated contexts. **16 executed: 11 Pass, 5 Fail.** A preliminary TC05 assertion incorrectly assumed newline separators between HTML nodes; it was corrected to check each field independently and the full 16-case run was repeated. That harness error is not a product defect.

Local reproducibility artifacts (not submitted): `.lab-work/lab9-check.mjs` and `.lab-work/lab9-results.json`. Command from the original workspace: `node .lab-work/lab9-check.mjs` with the app running on port 5173. Submitted [bug reports](bug-reports.md) contain the evidence and human-reproducible steps.
