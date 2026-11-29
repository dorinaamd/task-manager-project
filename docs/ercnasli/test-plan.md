# Test Plan — Ercan Aslı

## Features under test
1. Add a task
2. Delete a task
3. Edit a task
4. Mark complete / incomplete
5. Filter by category
6. Sort by importance

## Requirements (from README)
1. Title and Importance are required
2. Description and Category are optional
3. Completeness is false by default
4. Importance is Medium by default
5. Category is Work by default
6. Title starts with a capital letter

## Test cases
| ID  | Feature | Steps | Expected |
|-----|---------|-------|----------|
| T1  | Add     | Title only, Importance=High | Task appears, Complete=false |
| T2  | Add     | No title | Task rejected, error shown |
| T3  | Delete  | Delete 1 of 2 tasks | Only that task disappears |
| T4  | Edit    | Edit title, leave other fields | Other fields unchanged |
| T5  | Filter  | Filter by "Work" | Only Work tasks shown |
| T6  | Sort    | Sort by importance | High, then Medium, then Low |