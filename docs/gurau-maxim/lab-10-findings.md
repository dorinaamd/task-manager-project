# Lab 10 — Playwright UI findings

Student: Gurău Maxim, INFa-241 · Executed 8 December 2026

## Environment and setup

Branch: `lab-10-gurau-maxim`, based on `origin/main` at `ac3f456`. Windows; Node 26.13.0; Playwright 1.65.2; Chromium 159.0.8154.6. Existing Playwright dependency and shared config were reused. Installed locked dependencies with `npm ci` and browser components with `npx playwright install chromium`. Product code and shared config were not modified.

The spec contains exactly five tests, an isolated browser context per test, navigation in beforeEach, and per-file failure screenshot/trace/video settings. The form selects have no associated accessible labels, so the default checks use their known combobox order.

## Actual results

| Test | Result | Test duration |
| --- | --- | --- |
| The app loads and shows the Daybreak Tasks heading | Pass | 624 ms |
| A newly created task appears in the list | Pass | 707 ms |
| Importance defaults to Medium | Pass | 627 ms |
| Category defaults to Work | Pass | 657 ms |
| Deleting one of two tasks with the same title leaves the other task | Fail (intentional) | 6059 ms |

Final run: **4 passed, 1 failed, 0 skipped**; suite duration 10223 ms. Exit code 1 is expected for the documented defect. The red test is not hidden with test.fail() or skipped.

## Assertion sensitivity checks

Each of the four green tests was temporarily broken, run individually, and restored:

| Test | Temporary incorrect expectation | Actual isolated result |
| --- | --- | --- |
| Heading | Heading named Wrong heading | 1 failed |
| New task | Heading named Absent chapter | 1 failed |
| R4 | Default importance Low | 1 failed |
| R5 | Default category Home | 1 failed |

All correct assertions were restored before the final five-test run above. An initial anchored grep selected no tests for R4/R5; those attempts were not counted and the corrected filters were rerun. Local mutation logs are in `.lab-work/evidence/mutations/` relative to the original workspace.

## Duplicate-title Delete defect

Steps: open with fresh storage; add `Call mom` twice; verify two cards; click Delete on the first.

Expected: exactly one task remains. Actual: zero tasks remain. The final count assertion received 0 instead of 1.

![Actual list after deleting one duplicate](delete-duplicate.png)

This image is the actual failure screenshot copied from the final Playwright output, not a mockup.

Root cause: `src/components/TaskList.tsx` passes `task.title` from the Delete button to `onDeleteTask`. In `src/App.tsx`, `handleDeleteTasks(title)` filters with `task.title !== title`, removing every matching title. The task ID should identify the selected item. Product code remains unchanged.

## Trace findings

The generated trace archive was extracted and its actual events, snapshots and network records were inspected:

- Before Delete: the task-list snapshot contains two task cards.
- Action: the first Delete button is the recorded click target.
- After Delete: the task-list snapshot has no card children.
- Log: the target was visible, enabled and stable; the click completed; the subsequent count assertion repeatedly found 0.
- Click action duration: 57.647 ms. The failed test also includes the 5000 ms assertion timeout.
- Network: 15 recorded resource/WebSocket handshake entries, all with GET method; **0 HTTP DELETE requests**. Delete changes front-end state without a backend request.

`show-report` and `show-trace` were started successfully at ports 9323 and 9333. Interactive viewing of their UI tabs was **not verified**: Windows Computer Use stopped because it could not confidently determine the browser URL. The findings above come from the real trace data, not a claimed visual walkthrough. The teacher's interactive Before/Action/After, Log and Network exercise still needs a manual walkthrough.

## Commands and local evidence

Executed from the isolated Lab 10 worktree:

```powershell
$env:PLAYWRIGHT_HTML_OUTPUT_DIR='../evidence/lab10-final/report'
$env:PLAYWRIGHT_JSON_OUTPUT_FILE='../evidence/lab10-final/results.json'
npx playwright test tests/gurau-maxim.spec.ts --project=chromium --workers=1 --output=../evidence/lab10-final/results --reporter=list,html,json
npx playwright show-report ../evidence/lab10-final/report --host 127.0.0.1 --port 9323
npx playwright show-trace ../evidence/lab10-final/results/gurau-maxim-Deleting-one-o-c15ec-title-leaves-the-other-task-chromium/trace.zip --host 127.0.0.1 --port 9333
```

Portable test command on this branch: `npx playwright test tests/gurau-maxim.spec.ts --project=chromium`.

Original workspace paths: `.lab-work/evidence/lab10-final/report/index.html`, `.lab-work/evidence/lab10-final/results.json`, and `.lab-work/evidence/lab10-final/results/gurau-maxim-Deleting-one-o-c15ec-title-leaves-the-other-task-chromium/` (trace.zip, video.webm, test-failed-1.png).

The base branch already tracks another student's generated output. New output was redirected outside this worktree so it cannot alter those tracked reports. The necessary .gitignore entries were added for future test-results, playwright-report and Playwright cache output. Submitted changes are only the student spec, this note, the required screenshot and those ignore entries.
