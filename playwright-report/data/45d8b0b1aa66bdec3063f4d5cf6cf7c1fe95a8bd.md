# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: vladlisua.spec.ts >> deleting one of two same-tile task leave the other
- Location: tests\vladlisua.spec.ts:34:1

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
  2  | test.use({
  3  |     screenshot: 'only-on-failure',
  4  |     trace: 'retain-on-failure',
  5  |     video: 'retain-on-failure',
  6  | })
  7  | test.beforeEach (async ({ page }) => {
  8  |     await page.goto('/');
  9  | });
  10 | test ('the app loads and shows its heading' , async ({ page }) => { 
  11 |     await expect(page.getByRole('heading', { name: 'Daybreak Tasks' })).toBeVisible();
  12 | });
  13 | test ('a new task appears in the list', async ({ page }) => {
  14 |     await page.getByPlaceholder ('what do you need to do?').fill('Buy milk');
  15 |     await page.getByRole('button', { name: 'create task' }).click();
  16 |     await expect(page.getByRole('heading', { name : 'Buy milk' })).toBeVisible();
  17 | }); 
  18 | test(' a task created with High and Home shows both on its card ', async ({ page }) => {
  19 |     await page.locator('form select').first().selectOption('High');
  20 |     await page.locator('form select').nth(1).selectOption('Home');
  21 |     await page.getByPlaceholder('What do you need to do?').fill('Water plants');
  22 |     await page.getByRole('button', { name : 'Create task' }).click();
  23 |     const card = page.locator('.task-item').filter({ hasText: 'water plants' }); 
  24 |     await expect(card).toContainText('Importance: High'); 
  25 |     await expect(card).toContainText('Category: Home');
  26 | });
  27 | test ('clicking Mark Done changes the button to task Undone', async ({ page }) => {
  28 |     await page.getByPlaceholder('What do you need to do?').fill('Pay bills');
  29 |     await page.getByRole('button', { name: 'Create task' }).click();
  30 |     const card = page.locator('.task-item').filter({ hasText: 'Pay bills'});
  31 |     await card.getByRole('button', { name: 'Mark Done' }).click();
  32 |     await expect(card.getByRole('button', { name: 'Mark Undone' })).toBeVisible();
  33 | });
  34 | test('deleting one of two same-tile task leave the other', async ({ page }) => {
  35 |     for (let i = 0; i < 2; i++) {
  36 |         await page.getByPlaceholder('What do you need to do?').fill('Call mom');
  37 |         await page.getByRole('button', { name: 'Create task' }).click();
  38 |     }
  39 |     await expect(page.locator('.task-item')).toHaveCount(2);
  40 |     await page.locator('.task-item').first().getByRole('button', { name: 'Delete' }).click();
> 41 |     await expect(page.locator('.task-item')).toHaveCount(1);
     |                                              ^ Error: expect(locator).toHaveCount(expected) failed
  42 | });
```