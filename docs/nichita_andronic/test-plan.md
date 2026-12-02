TEST PLAN — Daybreak Tasks
Name: Nichita Andronic     Group: INFA-243

1. Scope
IN: Delete, Edit, Add, Complete, Filter, Sort features.
OUT: User authentication and database sync, because they are not implemented in the current version of the app.

2. Risk and order
| Feature | Likelihood (H/M/L) | Impact (H/M/L) | Order |
|---------|--------------------|----------------|-------|
| Delete  | High               | High           | 1     |
| Edit    | High               | High           | 2     |
| Add     | Medium             | High           | 3     |
| Sort    | Medium             | Medium         | 4     |
| Filter  | Low                | Medium         | 5     |
| Complete| Low                | Medium         | 6     |

3. Approach
Follows the Strategy. EP and BVA on Add/Edit forms. Exploratory testing on Delete and Edit to find data loss or state bugs. Non-functional check on UI elements (cursors).

4. Environment and data
Local environment on Chrome and Edge. Prepared data: tasks with duplicate titles, long descriptions, and empty titles.

5. Who and when
Nichita Andronic — all features — by the end of the lab session.

6. Risks to the plan
The local server may crash or Node.js dependencies may fail to install. Mitigation: run `npm install` early. A bug in Edit might block further testing. Mitigation: report it and skip to Delete.

7. Exit criteria
☐ All High-risk cases run
☐ 0 open Critical defects
☐ Every open Major defect has an owner
☐ At least 90% of planned test cases pass