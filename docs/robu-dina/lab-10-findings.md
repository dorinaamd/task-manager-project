
# Laboratory 10 – Automated Testing with Playwright

**Student:** Robu Dina  
**Project:** Daybreak Tasks  
**Testing framework:** Playwright  
**Browser:** Chromium

## 1. Objective

The objective of this laboratory work is to create and execute automated tests using Playwright, verify the functionality of the Daybreak Tasks application, and identify a defect through automated testing.

## 2. Automated Test Results

| Test | Requirement / Expected Behavior | Result |
|---|---|---|
| 1. App loads and shows its heading | The application displays the heading "Daybreak Tasks". | PASS |
| 2. A new task appears in the list | A newly created task appears in the task list. | PASS |
| 3. Task importance defaults to Medium | The default importance value is Medium. | PASS |
| 4. Task category defaults to Work | The default category value is Work. | PASS |
| 5. Deleting one of two same-title tasks leaves the other | Deleting one task must not delete another task with the same title. | FAIL |

**Total:** 5 tests executed, 4 passed, 1 failed.

## 3. Identified Bug

**Bug ID:** BUG-LAB10-01  
**Title:** Deleting one task removes all tasks with the same title  
**Severity:** Medium  
**Status:** Open

### Steps to Reproduce

1. Open the Daybreak Tasks application.
2. Create a task with the title "Call mom".
3. Create another task with the same title "Call mom".
4. Verify that two tasks are displayed.
5. Click the Delete button on the first task.
6. Check how many tasks remain.

### Expected Result

Only the selected task should be deleted. One task titled "Call mom" should remain.

### Actual Result

Both tasks are deleted. No task titled "Call mom" remains.

**Playwright assertion:**

- Expected: 1 task
- Received: 0 tasks

## 4. Evidence

The screenshot below was generated automatically by Playwright after the failing test.

![Screenshot of the failed duplicate deletion test](delete-duplicate.png)

Additional evidence generated locally:

- `video.webm` – video recording of the failing test.
- `trace.zip` – execution trace for debugging.
- Playwright HTML report – automated test execution results.

## 5. Root Cause Analysis

The defect is associated with deleting tasks based on their title instead of a unique task identifier.

The relevant application components are `TaskList.tsx` and `App.tsx`. When a deletion is performed using the task title, multiple tasks sharing that title can be removed together.

A possible correction would be to delete tasks using a unique identifier rather than their title.

The application source code was not modified as part of this laboratory work.

## 6. Conclusion

Five automated tests were implemented and executed using Playwright and Chromium.

Four tests passed, confirming the expected behavior of the tested features.

One test failed and revealed a functional defect: deleting one of two tasks with identical titles removes both tasks.

The failing test was retained intentionally to document and demonstrate the defect.