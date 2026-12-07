Files to add to the Daybreak Tasks repo (project root = the folder with package.json)

  playwright.config.ts        ->  <repo>/playwright.config.ts
  tests/daybreak.spec.ts      ->  <repo>/tests/daybreak.spec.ts

Also in the repo:

  package.json   add to "scripts":    "test:e2e": "playwright test"
  .gitignore     add two lines:       test-results
                                      playwright-report

Then, from the repo root:

  npm install -D @playwright/test     (adds it to package.json and package-lock.json)
  npx playwright install chromium     (once per computer)
  npx playwright test                 (starts the app itself)

Expected result on the current app: 4 passed, 3 failed.
The three failures are real defects (empty title creates a task, delete removes
every task with the same title, Cancel on edit marks the task done).

Commit package.json, package-lock.json, playwright.config.ts and tests/ to main
before the lecture, so students get them with git pull + npm install.
