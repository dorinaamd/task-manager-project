# Test Cases — Daybreak Tasks

| ID | Req | Steps | Expected | Result |
|----|-----|-------|----------|--------|
| TC-1.1 | R1 | Type "Buy milk", select Importance "Medium", click Create Task | Task "Buy milk" is created and appears in the list | Pass |
| TC-1.2 | R1 | Leave Title empty, click Create Task | No task is created | FAIL |
| TC-1.3 | R1 | Type only spaces `"   "` in Title, click Create Task | No task is created (spaces-only title rejected) | FAIL |
| TC-2.1 | R2 | Type "Read book", leave Description empty, select Category "Work", click Create Task | Task is created without description | Pass |
| TC-3.1 | R3 | Create a new task "Call mom" and check its initial status | Task is marked as incomplete (`false`) by default | Pass |
| TC-4.1 | R4 | Type "Pay bills" without changing Importance, click Create Task | Task is created with Importance "Medium" by default | Pass |
| TC-5.1 | R5 | Type "Prepare report" without changing Category, click Create Task | Task is created with Category "Work" by default | Pass |
| TC-6.1 | R6 | Type lowercase `"buy milk"` in Title, click Create Task | Task is saved with a capital first letter: `"Buy milk"` | Pass |
| TC-D.1 | - | Create two tasks titled `"Call mom"`, click Delete on one of them | Only the selected task is deleted; one `"Call mom"` task remains | FAIL |