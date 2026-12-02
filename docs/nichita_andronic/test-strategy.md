TEST STRATEGY — Daybreak Tasks
Names: Nichita Andronic     Group: INFA-243

1. Goal and scope
Check that the 6 core features of Daybreak Tasks (Add, Delete, Edit, Complete, Filter, Sort) work correctly according to the 6 requirements in the README. Out of scope: user authentication and database synchronization (not present in the app).

2. Techniques
Equivalence Partitioning (EP) and Boundary Value Analysis (BVA) for input fields (Title, Description). Decision table for sorting and filtering rules. Exploratory testing for Edit and Delete actions.

3. Levels and types
System level testing. Functional tests for all features, plus non-functional UI checks (checking cursors, visual state changes, and console errors).

4. Environment and data
Local environment (`localhost:5173`) in Chrome (latest version). Use test accounts and test data only. Never use real personal data for tasks.

5. Tools
VS Code for code inspection, GitHub for documents and bug reports, browser DevTools (F12) for checking local storage and console errors.

6. Priorities and rules
Delete and Edit features first (they risk data loss). No release if there is an open Critical (P1) defect. This Strategy is reviewed at every milestone.