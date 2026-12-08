# Test Strategy — TodoMVC (React)

**Name:** Ciubotaru Stanislav · **Group:** TI-241

## 1. Scope
We verify that adding, completing, editing, deleting and filtering tasks work correctly and that the list survives a page reload.
**Never in scope:** the "learn" side panel and its external links (React docs, GitHub, Stack Overflow), the hosting of todomvc.com.

## 2. Techniques
- **EP + BVA** on the task text (empty, spaces only, 1 character, long text, special characters).
- **State transitions** for a task (active ↔ completed → deleted; editing → save / cancel with Esc).
- **Decision table** for filter × task state × "items left" counter.
- **Exploratory** session of 30 min for every new feature.

## 3. Levels and types
System level, through the UI. Functional tests on the 5 features, plus four non-functional checks on every release:
Lighthouse, keyboard-only, phone widths 375 px and 320 px, a second browser.

## 4. Environment and data
| Item | Choice |
|---|---|
| Browsers | Chrome (latest) main, Firefox second |
| Widths | 1280 px, 375 px, 320 px |
| Data | empty list; prepared list of 5 tasks (2 completed) |
| Rule | every test starts with an empty localStorage; no personal data in tasks |

## 5. Tools
Jira for defects (title format *Where · What · When*), TestRail for test cases, GitHub for documents and Playwright tests, Chrome DevTools for Lighthouse and Device Mode.

## 6. Priorities and rules
Add and delete are tested first — losing a task is the worst outcome.
Every action must be possible with the keyboard only, with a visible focus.
**No release with an open Critical defect.** This page is reviewed at every milestone.
