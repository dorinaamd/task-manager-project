# Test Strategy — Ercan Aslı

## Scope
- In scope: Add, Delete, Edit, Complete/Incomplete, Filter by category, Sort by importance
- Out of scope: authentication, persistence across sessions, mobile layout

## Test types
- Functional testing (manual, exploratory)
- Boundary and negative testing
- UI/state verification

## Risk-based priorities
| Feature  | Risk   | Order |
|----------|--------|-------|
| Delete   | High   | 1     |
| Edit     | High   | 2     |
| Add      | Medium | 3     |
| Complete | Medium | 4     |
| Filter   | Low    | 5     |
| Sort     | Low    | 6     |

## Entry / Exit criteria
- Entry: App runs on localhost:5173, README requirements read.
- Exit: Every high-risk feature has at least 1 test; all discovered failures have a bug report.

## Tools
- VS Code, Git Bash, Chrome DevTools (F12), GitHub pull requests.