# Test Plan — TodoMVC (React), Sprint 1 (weeks 1–2, December 2026)

**Name:** Ciubotaru Stanislav · **Group:** TI-241

## 1. Scope
- **IN:** add, delete (one task and "Clear completed"), edit, complete and "toggle all", filters and counter, persistence after reload, keyboard access for all of these.
- **OUT:**
  - the "learn" panel and external links — not part of the app, we do not control them;
  - sync between two open tabs — no requirement for it;
  - performance with thousands of tasks — local app, postponed to the next sprint.

## 2. Risk and order
| Feature | Likelihood | Impact | Order | Why |
|---|---|---|---|---|
| Delete | High | High | 1 | Already failed the keyboard check (Lab 7); a wrong delete loses data |
| Edit | High | Medium | 2 | Double-click only (Lab 7); Esc / blur / empty text have different rules |
| Add | Medium | High | 3 | Core feature; spaces and empty text are edge cases |
| Filters and counter | Medium | Medium | 4 | Combines task state with the chosen filter |
| Complete / toggle all | Low | Medium | 5 | Passed the keyboard check in Lab 7 |
| Persistence after reload | Low | High | 6 | Depends on localStorage; checked once per flow |

## 3. Approach
Follows the Strategy. State transitions for edit (Enter, Esc, click outside, empty text) and delete; EP + BVA on the task text;
decision table for filters × state × counter. The keyboard-only check is repeated on delete and edit (Lab 7 defects 1–3),
the 320 px width on the add field (Lab 7 defect 4).

## 4. Environment and data
Chrome and Firefox, latest; widths 1280, 375 and 320 px. Prepared list of 5 tasks (2 completed) plus one task of 200 characters.
localStorage cleared before each case.

## 5. Who and when
| Who | What | By |
|---|---|---|
| Ciubotaru Stanislav | Test cases for all 6 features, in risk order | Friday, week 1 |
| Ciubotaru Stanislav | Run High cases + non-functional checks | Wednesday, week 2 |
| Ciubotaru Stanislav | Run remaining cases, retest defects, report | Friday, week 2 |

## 6. Risks for the plan
- Lighthouse and Firefox were not available on the machine used in Lab 7 — if not installed by Wednesday of week 2, those checks stay "not run" and are reported as such.
- The public site may be updated during the sprint — record the version (date and hash of index.js) at the start of each session; on change, rerun the High cases.

## 7. Exit criteria
- [ ] All High-risk cases (order 1–3) run in Chrome and Firefox
- [ ] 0 open Critical defects
- [ ] Every open Major defect has an owner and a retest date
- [ ] At least 90% of planned cases pass (Blocked cases count in the denominator)
- [ ] The 4 Lab 7 defects are retested (Pass / Fail) or marked "Won't fix" with a reason
