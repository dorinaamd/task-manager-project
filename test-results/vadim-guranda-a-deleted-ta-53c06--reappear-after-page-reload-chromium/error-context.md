# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: vadim-guranda.spec.ts >> a deleted task does not reappear after page reload
- Location: tests/vadim-guranda.spec.ts:129:1

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByRole('heading', { name: 'Review lecture notes', exact: true })
Expected: 0
Received: 1
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" getByRole('heading', { name: 'Review lecture notes', exact: true }) with timeout 5000ms
  - waiting for getByRole('heading', { name: 'Review lecture notes', exact: true })
    14 × locator resolved to 1 element
       - unexpected value "1"

```

# Page snapshot

```yaml
- generic [ref=f1e3]:
  - banner [ref=f1e4]:
    - heading "Daybreak Tasks" [level=1] [ref=f1e5]
    - paragraph [ref=f1e6]: Plan your day, one task at a time
  - main [ref=f1e7]:
    - generic [ref=f1e9]:
      - textbox "What do you need to do?" [ref=f1e10]
      - textbox "Add a note (optional)" [ref=f1e11]
      - generic [ref=f1e12]:
        - generic [ref=f1e13]: Importance
        - generic [ref=f1e14]: Category
      - generic [ref=f1e15]:
        - combobox [ref=f1e16]:
          - option "Low"
          - option "Medium" [selected]
          - option "High"
        - combobox [ref=f1e17]:
          - option "Work" [selected]
          - option "Social"
          - option "Home"
          - option "Hobby"
      - button "Create Task" [ref=f1e19]
    - generic [ref=f1e20]:
      - combobox [ref=f1e21]:
        - option "All categories" [selected]
        - option "Work"
        - option "Social"
        - option "Home"
        - option "Hobby"
      - combobox [ref=f1e22]:
        - 'option "Priority: Low to High" [selected]'
        - 'option "Priority: High to Low"'
    - generic [ref=f1e25]:
      - heading "Review lecture notes" [level=3] [ref=f1e26]
      - paragraph
      - paragraph [ref=f1e27]: "Importance: Medium"
      - paragraph [ref=f1e28]: "Category: Work"
      - generic [ref=f1e29]:
        - button "Mark Done" [ref=f1e30] [cursor=pointer]
        - button "Delete" [ref=f1e31] [cursor=pointer]
        - button "Edit" [ref=f1e32]
```

# Test source

```ts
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
  144 | 
  145 |     await page.reload();
  146 | 
> 147 |     await expect(task).toHaveCount(0);
      |                        ^ Error: expect(locator).toHaveCount(expected) failed
  148 | });
```