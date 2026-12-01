# Laboratory 10 – Automated Testing with Playwright

**Student:** Popusoi Violeta  
**Project:** Daybreak Tasks  
**Testing framework:** Playwright  
**Programming language:** TypeScript  
**Browser:** Chromium

## 1. Objective

The objective of this laboratory is to implement automated tests for the Daybreak Tasks application using Playwright, verify the main application functionalities, identify software defects, and validate their corrections.

## 2. Test Environment

- Application: Daybreak Tasks (React + TypeScript)
- Testing framework: Playwright
- Browser: Chromium
- Test file: `tests/Popusoi-Violeta.spec.ts`
- Configuration file: `playwright.config.ts`
- Execution command: `npx.cmd playwright test`

## 3. Automated Test Cases

| Test ID | Test Description | Expected Result | Final Status |
|---|---|---|---|
| TC-01 | Verify application heading | The Daybreak Tasks heading is displayed | PASS |
| TC-02 | Create a new task | The new task appears in the task list | PASS |
| TC-03 | Validate required task title (R1) | A task without a title cannot be created | PASS |
| TC-04 | Verify title capitalization (R6) | The first letter of the task title is capitalized | PASS |
| TC-05 | Verify default importance (R4) | The default importance is Medium | PASS |
| TC-06 | Verify default category (R5) | The default category is Work | PASS |
| TC-07 | Verify optional description (R2) | A task can be created without a description | PASS |
| TC-08 | Verify initial completion status (R3) | A new task is initially incomplete | PASS |
| TC-09 | Mark a task as completed | The task changes to completed status | PASS |
| TC-10 | Edit a task title | The updated title is displayed | PASS |
| TC-11 | Delete one of two tasks with identical titles | Only the selected task is deleted | PASS |

## 4. Identified Bugs

### BUG-01 – Task creation without a title

**Related test:** TC-03

**Problem:** The application initially allowed users to create tasks with empty titles.

**Expected behavior:** A task must have a non-empty title.

**Actual behavior before correction:** A task was created even when the title field was empty.

**Correction:** Added title validation in `TaskForm.tsx` using `trim()` to prevent empty or whitespace-only titles.

**Final result:** PASS – The issue was corrected and verified through automated testing.

### BUG-02 – Incorrect deletion of tasks with identical titles

**Related test:** TC-11

**Problem:** The application initially deleted all tasks sharing the same title when the user attempted to delete only one task.

**Expected behavior:** Only the selected task should be deleted.

**Actual behavior before correction:** Both tasks with the same title were removed.

**Correction:** Updated the deletion logic in `TaskList.tsx` and `App.tsx` to identify tasks by their unique ID instead of their title.

**Final result:** PASS – The issue was corrected and verified through automated testing.

## 5. Test Execution Results

All automated tests were executed using:

`npx.cmd playwright test`

**Final execution results:**

- Total tests: 11
- Passed: 11
- Failed: 0
- Execution time: 7.0 seconds

## 6. Conclusion

During Laboratory 10, eleven automated tests were implemented using Playwright and TypeScript for the Daybreak Tasks application.

The testing process identified two functional defects related to task title validation and task deletion. Both defects were corrected and successfully verified through repeated automated testing.

The final test execution confirmed that all eleven implemented test cases passed successfully.