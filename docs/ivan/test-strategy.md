# Test Strategy — Daybreak Tasks

## Objective

Check that the six documented task operations work as users expect, with priority on unintended data loss and state changes. This strategy was drafted for Lab 9 because the Lab 8 strategy was not available in the supplied materials.

## Scope

In scope: add, edit, delete, mark complete/incomplete, filter by category, sort by importance, and the documented defaults and title rule. Exploratory testing focuses on duplicate titles, Cancel during editing, and preserving fields that were not changed.

Out of scope: backend/API behavior, multi-user access, performance, and automated UI tests. The app is front-end only and stores task data in the browser.

## Approach

- Use the README requirements as the expected behavior and record assumptions where requirements are incomplete.
- Run risk-based manual functional checks in the browser, starting with edit and delete because they can alter or remove user data.
- Cover normal, boundary, and negative inputs; combine filtering and sorting after individual checks.
- Reproduce each failure from a clean state, record the visible result, and trace one failure from the UI handler to the state update in source code.
- Do not change application code during this lab; report defects separately from the test artifacts.

## Environment and data

Windows, Node.js/npm, Vite development server, Chromium-based browser at `http://127.0.0.1:5173/`. Use short, unique test titles except when deliberately testing duplicate titles. Clear the app's browser data between independent runs if prior tasks affect results.

## Entry and exit criteria

Entry: repository cloned, dependencies installed, app opens locally. Exit: each in-scope feature has a documented check, at least two reproducible bug reports are written, and at least one root cause cites the source file and function.

## Risks

Task state is held in browser storage, so old test data may affect results. Requirements do not define exact sort order, title validation feedback, or confirmation before deletion; record these as open questions rather than defects without further evidence.

## Deliverables

`test-strategy.md`, `test-plan.md`, and `bug-reports.md` in this folder on branch `ivan`.
