# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: vadim-guranda.spec.ts >> creating a task without a title is prevented
- Location: tests/vadim-guranda.spec.ts:37:1

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('.task-item')
Expected: 0
Received: 1
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" locator('.task-item') with timeout 5000ms
  - waiting for locator('.task-item')
    14 × locator resolved to 1 element
       - unexpected value "1"

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - banner [ref=e4]:
    - heading "Daybreak Tasks" [level=1] [ref=e5]
    - paragraph [ref=e6]: Plan your day, one task at a time
  - main [ref=e7]:
    - generic [ref=e9]:
      - textbox "What do you need to do?" [ref=e10]
      - textbox "Add a note (optional)" [ref=e11]
      - generic [ref=e12]:
        - generic [ref=e13]: Importance
        - generic [ref=e14]: Category
      - generic [ref=e15]:
        - combobox [ref=e16]:
          - option "Low"
          - option "Medium" [selected]
          - option "High"
        - combobox [ref=e17]:
          - option "Work" [selected]
          - option "Social"
          - option "Home"
          - option "Hobby"
      - button "Create Task" [active] [ref=e19]
    - generic [ref=e20]:
      - combobox [ref=e21]:
        - option "All categories" [selected]
        - option "Work"
        - option "Social"
        - option "Home"
        - option "Hobby"
      - combobox [ref=e22]:
        - 'option "Priority: Low to High" [selected]'
        - 'option "Priority: High to Low"'
    - generic [ref=e25]:
      - heading [level=3]
      - paragraph [ref=e26]: Prepare for the exam
      - paragraph [ref=e27]: "Importance: Medium"
      - paragraph [ref=e28]: "Category: Work"
      - generic [ref=e29]:
        - button "Mark Done" [ref=e30] [cursor=pointer]
        - button "Delete" [ref=e31] [cursor=pointer]
        - button "Edit" [ref=e32]
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test';
  2   | 
  3   | test.beforeEach(async ({ page }) => {
  4   |     await page.goto('/');
  5   | });
  6   | 
  7   | test('the app loads and shows its heading', async ({ page }) => {
  8   |     await expect(
  9   |         page.getByRole('heading', { name: 'Daybreak Tasks' })
  10  |     ).toBeVisible();
  11  | });
  12  | 
  13  | test('the user can create a task', async ({ page }) => {
  14  | 
  15  |     await page.getByPlaceholder('What do you need to do?')
  16  |         .fill('Homework');
  17  | 
  18  |     await page.getByRole('button', { name: 'Create Task' })
  19  |         .click();
  20  | 
  21  |     await expect(
  22  |         page.getByRole('heading', { name: 'Homework', exact: true })
  23  |     ).toBeVisible();
  24  | });
  25  | 
  26  | test('a task title begins with a capital letter', async ({ page }) => {
  27  |     await page.getByPlaceholder('What do you need to do?')
  28  |         .fill('read a book');
  29  | 
  30  |     await page.getByRole('button', { name: 'Create Task' }).click();
  31  | 
  32  |     await expect(
  33  |         page.getByRole('heading', { name: 'Read a book', exact: true })
  34  |     ).toBeVisible();
  35  | });
  36  | 
  37  | test('creating a task without a title is prevented', async ({ page }) => {
  38  |     await page.getByPlaceholder('Add a note (optional)')
  39  |         .fill('Prepare for the exam');
  40  | 
  41  |     await page.getByRole('button', { name: 'Create Task' }).click();
  42  | 
> 43  |     await expect(page.locator('.task-item')).toHaveCount(0);
      |                                              ^ Error: expect(locator).toHaveCount(expected) failed
  44  | });
  45  | 
  46  | test('a newly created task is initially incomplete', async ({ page }) => {
  47  |     await page.getByPlaceholder('What do you need to do?')
  48  |         .fill('Study mathematics');
  49  | 
  50  |     await page.getByRole('button', { name: 'Create Task' }).click();
  51  | 
  52  |     const task = page.locator('.task-item')
  53  |         .filter({ hasText: 'Study mathematics' });
  54  | 
  55  |     await expect(
  56  |         task.getByRole('button', { name: 'Mark Done', exact: true })
  57  |     ).toBeVisible();
  58  | });
  59  | 
  60  | test('deleting a task does not remove another task with the same title', async ({ page }) => {
  61  |     const title = page.getByPlaceholder('What do you need to do?');
  62  |     const create = page.getByRole('button', { name: 'Create Task' });
  63  | 
  64  |     await title.fill('Complete homework');
  65  |     await create.click();
  66  | 
  67  |     await title.fill('Complete homework');
  68  |     await create.click();
  69  | 
  70  |     const tasks = page.locator('.task-item');
  71  | 
  72  |     await expect(tasks).toHaveCount(2);
  73  | 
  74  |     await tasks.first()
  75  |         .getByRole('button', { name: 'Delete' }).click();
  76  | 
  77  |     await expect(tasks).toHaveCount(1);
  78  | });
  79  | 
  80  | test('cancelling an edit preserves the original task', async ({ page }) => {
  81  |     await page.getByPlaceholder('What do you need to do?')
  82  |         .fill('Prepare presentation');
  83  | 
  84  |     await page.getByRole('button', { name: 'Create Task' }).click();
  85  | 
  86  |     const task = page.locator('.task-item').first();
  87  | 
  88  |     await task.getByRole('button', { name: 'Edit' }).click();
  89  |     await task.getByRole('button', { name: 'Cancel' }).click();
  90  | 
  91  |     await expect(
  92  |         task.getByRole('heading', { name: 'Prepare presentation' })
  93  |     ).toBeVisible();
  94  | 
  95  |     await expect(
  96  |         task.getByRole('button', { name: 'Mark Done', exact: true })
  97  |     ).toBeVisible();
  98  | });
  99  | 
  100 | test('a task can be marked as completed', async ({ page }) => {
  101 |     await page.getByPlaceholder('What do you need to do?')
  102 |         .fill('Finish laboratory');
  103 | 
  104 |     await page.getByRole('button', { name: 'Create Task' }).click();
  105 | 
  106 |     const task = page.locator('.task-item').first();
  107 | 
  108 |     await task.getByRole('button', { name: 'Mark Done', exact: true })
  109 |         .click();
  110 | 
  111 |     await expect(
  112 |         task.getByRole('button', { name: 'Mark Done', exact: true })
  113 |     ).toHaveCount(0);
  114 | });
  115 | 
  116 | test('a created task remains available after reloading the page', async ({ page }) => {
  117 |     await page.getByPlaceholder('What do you need to do?')
  118 |         .fill('Learn Playwright');
  119 | 
  120 |     await page.getByRole('button', { name: 'Create Task' }).click();
  121 | 
  122 |     await page.reload();
  123 | 
  124 |     await expect(
  125 |         page.getByRole('heading', { name: 'Learn Playwright', exact: true })
  126 |     ).toBeVisible();
  127 | });
  128 | 
  129 | test('a deleted task does not reappear after page reload', async ({ page }) => {
  130 |     await page.getByPlaceholder('What do you need to do?')
  131 |         .fill('Review lecture notes');
  132 | 
  133 |     await page.getByRole('button', { name: 'Create Task' }).click();
  134 | 
  135 |     await page.getByRole('button', { name: 'Delete', exact: true })
  136 |         .click();
  137 | 
  138 |     const task = page.getByRole('heading', {
  139 |         name: 'Review lecture notes',
  140 |         exact: true
  141 |     });
  142 | 
  143 |     await expect(task).toHaveCount(0);
```