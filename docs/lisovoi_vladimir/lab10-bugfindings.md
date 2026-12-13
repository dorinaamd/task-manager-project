Title: "deleting one of two same-tile task leave the other".
Before clicking on "Delete" button we have 2 tasks. After deleting any task with the same name nothing will left.
Log is saying 
    Call log:
  - Expect "toHaveCount" locator('.task-item') with timeout 5000ms
  - waiting for locator('.task-item')
    14 × locator resolved to 0 elements
       - unexpected value "0"
Network tab doesn't show itself because of tasks being located in browser

# Lab 10 findings
## My tests
| Test                                        | Rule | Result |
|---------------------------------------------|------|--------|
| the app loads and shows its heading         | —    | Pass   |
| a new task appears in the list              | —    | Pass   |
| (your two tests from Step 5)                | R…   | Pass   |
| deleting one of two same-title tasks …      | —    | FAIL   |
## Failure: delete removes every task with the same title
- Steps: add "Call mom" twice, click Delete on one.
- Expected: 1 task left. Received: 0.
- Evidence: ![screenshot](delete-duplicate.png)
- Root cause: TaskList.tsx passes task.title; App.tsx filters by it.