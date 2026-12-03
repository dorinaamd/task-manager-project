# Lab 10 Findings

## 1. My automated tests

| Test | Expected result | Actual result |
|---|---|---|
| The app loads and shows its heading | The application heading is visible | PASS |
| A new task appears in the list | The created task appears in the list | PASS |
| Importance defaults to Medium | The default importance is Medium | PASS |
| Marking a task done changes the button to Mark Undone | The button changes to Mark Undone | PASS |
| Deleting one of two same-title tasks leaves the other | One task remains after deleting the first | FAIL |

## 2. Identified issue: Deleting duplicate tasks

**Description:**

When two tasks have the same title, deleting one task removes both tasks from the list.

**Steps to reproduce:**
1. Open the Daybreak Tasks application.
2. Create a task named "Call mom".
3. Create another task with the same title.
4. Verify that two tasks are displayed.
5. Click the Delete button on the first task.

**Expected result:**

Only the selected task should be deleted. The second task should remain visible.

**Actual result:**

Both tasks disappear from the list.

**Test result:**

FAIL

**Playwright assertion:**

Expected: 1 task  
Received: 0 tasks

## 3. Evidence

The failed test generated the following evidence:
- Screenshot: `delete-duplicate.png`
- Video: `video.webm`
- Trace: `trace.zip`

![Screenshot of the failed test](delete-duplicate.png)

## 4. Conclusion

Four tests passed successfully, while one test failed.

The failed test identified a problem in the task deletion functionality. When multiple tasks have the same title, deleting one also removes the other.

The application should identify tasks using unique identifiers instead of relying only on their titles.