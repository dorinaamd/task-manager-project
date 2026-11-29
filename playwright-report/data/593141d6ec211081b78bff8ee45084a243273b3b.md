# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: sukra.spec.ts >> deleting one of two same-title tasks leaves the other
- Location: tests\sukra.spec.ts:36:1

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
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test.use({
  4  |   screenshot: 'only-on-failure',
  5  |   trace: 'retain-on-failure',
  6  |   video: 'retain-on-failure',
  7  | });
  8  | 
  9  | test.beforeEach(async ({ page }) => {
  10 |   await page.goto('/');
  11 | });
  12 | 
  13 | test('the app loads and shows its heading', async ({ page }) => {
  14 |   await expect(page.getByRole('heading', { name: 'Daybreak Tasks' })).toBeVisible();
  15 | });
  16 | 
  17 | test('a new task appears in the list', async ({ page }) => {
  18 |   await page.getByPlaceholder('What do you need to do?').fill('Buy milk');
  19 |   await page.getByRole('button', { name: 'Create Task' }).click();
  20 |   await expect(page.getByRole('heading', { name: 'Buy milk' })).toBeVisible();
  21 | });
  22 | 
  23 | test('importance defaults to Medium', async ({ page }) => {
  24 |   const importance = page.locator('form select').first();
  25 |   await expect(importance).toHaveValue('Medium');
  26 | });
  27 | 
  28 | test('marking a task done changes the button to Mark Undone', async ({ page }) => {
  29 |   await page.getByPlaceholder('What do you need to do?').fill('Walk the dog');
  30 |   await page.getByRole('button', { name: 'Create Task' }).click();
  31 |   const card = page.locator('.task-item').filter({ hasText: 'Walk the dog' });
  32 |   await card.getByRole('button', { name: 'Mark Done' }).click();
  33 |   await expect(card.getByRole('button', { name: 'Mark Undone' })).toBeVisible();
  34 | });
  35 | 
  36 | test('deleting one of two same-title tasks leaves the other', async ({ page }) => {
  37 |   for (let i = 0; i < 2; i++) {
  38 |     await page.getByPlaceholder('What do you need to do?').fill('Call mom');
  39 |     await page.getByRole('button', { name: 'Create Task' }).click();
  40 |   }
  41 |   await expect(page.locator('.task-item')).toHaveCount(2);
  42 |   await page.locator('.task-item').first().getByRole('button', { name: 'Delete' }).click();
> 43 |   await expect(page.locator('.task-item')).toHaveCount(1);
     |                                            ^ Error: expect(locator).toHaveCount(expected) failed
  44 | });
```