# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: vezetiu-evelina.spec.ts >> deleting one of two same-title tasks leaves the other
- Location: tests\vezetiu-evelina.spec.ts:57:1

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('.task-item')
Expected: 1
Received: 0
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" locator('.task-item') with timeout 5000ms
  - waiting for locator('.task-item')
    14 × locator resolved to 0 elements
       - unexpected value "0"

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
      - button "Create Task" [ref=e19]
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
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test';
  2   | 
  3   | test.use({
  4   |   screenshot: 'only-on-failure',
  5   |   trace: 'retain-on-failure',
  6   |   video: 'retain-on-failure',
  7   | });
  8   | 
  9   | test.beforeEach(async ({ page }) => {
  10  |   await page.goto('/');
  11  | });
  12  | 
  13  | test('the app loads and shows its heading', async ({ page }) => {
  14  |   await expect(page.getByRole('heading', { name: 'Daybreak Tasks' })).toBeVisible();
  15  | });
  16  | 
  17  | test('a new task appears in the list', async ({ page }) => {
  18  |   await page.getByPlaceholder('What do you need to do?').fill('Buy milk');
  19  |   await page.getByRole('button', { name: 'Create Task' }).click();
  20  | 
  21  |   await expect(page.getByRole('heading', { name: 'Buy milk' })).toBeVisible();
  22  | });
  23  | 
  24  | // R4: Importance defaults to Medium.
  25  | test('importance defaults to Medium', async ({ page }) => {
  26  |   await expect(page.getByRole('combobox').nth(0)).toHaveValue('Medium');
  27  | });
  28  | 
  29  | // R5: Category defaults to Work.
  30  | test('category defaults to Work', async ({ page }) => {
  31  |   await expect(page.getByRole('combobox').nth(1)).toHaveValue('Work');
  32  | });
  33  | 
  34  | // C: a task created with High and Home shows both on its card.
  35  | test('a task created with High and Home shows both on its card', async ({ page }) => {
  36  |   await page.getByPlaceholder('What do you need to do?').fill('Clean the kitchen');
  37  |   await page.getByRole('combobox').nth(0).selectOption('High');
  38  |   await page.getByRole('combobox').nth(1).selectOption('Home');
  39  |   await page.getByRole('button', { name: 'Create Task' }).click();
  40  | 
  41  |   const card = page.locator('.task-item').filter({ hasText: 'Clean the kitchen' });
  42  |   await expect(card).toContainText('Importance: High');
  43  |   await expect(card).toContainText('Category: Home');
  44  | });
  45  | 
  46  | // D: Mark Done changes the button to Mark Undone.
  47  | test('clicking Mark Done changes the button to Mark Undone', async ({ page }) => {
  48  |   await page.getByPlaceholder('What do you need to do?').fill('Water the plants');
  49  |   await page.getByRole('button', { name: 'Create Task' }).click();
  50  | 
  51  |   await page.getByRole('button', { name: 'Mark Done' }).click();
  52  | 
  53  |   await expect(page.getByRole('button', { name: 'Mark Undone' })).toBeVisible();
  54  | });
  55  | 
  56  | // Delete removes only the task you clicked.
  57  | test('deleting one of two same-title tasks leaves the other', async ({ page }) => {
  58  |   for (let i = 0; i < 2; i++) {
  59  |     await page.getByPlaceholder('What do you need to do?').fill('Call mom');
  60  |     await page.getByRole('button', { name: 'Create Task' }).click();
  61  |   }
  62  |   await expect(page.locator('.task-item')).toHaveCount(2);
  63  | 
  64  |   await page.locator('.task-item').first()
  65  |     .getByRole('button', { name: 'Delete' }).click();
  66  | 
> 67  |   await expect(page.locator('.task-item')).toHaveCount(1);
      |                                            ^ Error: expect(locator).toHaveCount(expected) failed
  68  | });
  69  | 
  70  | // E: filtering by Home leaves only the Home task.
  71  | test('filtering by Home leaves exactly one card', async ({ page }) => {
  72  |   await page.getByPlaceholder('What do you need to do?').fill('Write report');
  73  |   await page.getByRole('combobox').nth(1).selectOption('Work');
  74  |   await page.getByRole('button', { name: 'Create Task' }).click();
  75  | 
  76  |   await page.getByPlaceholder('What do you need to do?').fill('Wash dishes');
  77  |   await page.getByRole('combobox').nth(1).selectOption('Home');
  78  |   await page.getByRole('button', { name: 'Create Task' }).click();
  79  | 
  80  |   await page.getByRole('combobox').nth(2).selectOption('Home');
  81  | 
  82  |   await expect(page.locator('.task-item')).toHaveCount(1);
  83  | });
  84  | 
  85  | // F: a created task is still there after reload.
  86  | test('a task is still there after reloading the page', async ({ page }) => {
  87  |   await page.getByPlaceholder('What do you need to do?').fill('Pay the bills');
  88  |   await page.getByRole('button', { name: 'Create Task' }).click();
  89  | 
  90  |   await page.reload();
  91  | 
  92  |   await expect(page.getByRole('heading', { name: 'Pay the bills' })).toBeVisible();
  93  | });
  94  | 
  95  | // The title box is empty after a task is created.
  96  | test('the title box is empty after creating a task', async ({ page }) => {
  97  |   await page.getByPlaceholder('What do you need to do?').fill('Read a book');
  98  |   await page.getByRole('button', { name: 'Create Task' }).click();
  99  | 
  100 |   await expect(page.getByPlaceholder('What do you need to do?')).toBeEmpty();
  101 | });
```