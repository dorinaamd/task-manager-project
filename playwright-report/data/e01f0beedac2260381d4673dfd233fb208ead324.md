# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: kirliknast.spec.ts >> the app loads and shows its heading
- Location: tests\kirliknast.spec.ts:3:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('heading', { name: 'My List' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('heading', { name: 'My List' }) with timeout 5000ms
  - waiting for getByRole('heading', { name: 'My List' })

```

```yaml
- banner:
  - heading "Daybreak Tasks" [level=1]
  - paragraph: Plan your day, one task at a time
- main:
  - textbox "What do you need to do?"
  - textbox "Add a note (optional)"
  - text: Importance Category
  - combobox:
    - option "Low"
    - option "Medium" [selected]
    - option "High"
  - combobox:
    - option "Work" [selected]
    - option "Social"
    - option "Home"
    - option "Hobby"
  - button "Create Task"
  - combobox:
    - option "All categories" [selected]
    - option "Work"
    - option "Social"
    - option "Home"
    - option "Hobby"
  - combobox:
    - 'option "Priority: Low to High" [selected]'
    - 'option "Priority: High to Low"'
```

# Test source

```ts
  1  | import {test, expect} from '@playwright/test'
  2  | 
  3  | test('the app loads and shows its heading', async ({page}) => {
  4  |     await page.goto('/');
> 5  |     await expect(page.getByRole('heading', {name: 'My List'})).toBeVisible();      
     |                                                                ^ Error: expect(locator).toBeVisible() failed
  6  | 
  7  | });
  8  | 
  9  | test('a new task appears in the list', async ({ page }) => {
  10 |     await page.goto('/');
  11 |     await page.getByPlaceholder('What do you need to do?').fill('Do lab10');
  12 |     await page.getByRole('button', { name: 'Create Task' }).click();
  13 |     await expect(page.getByRole('heading', { name: 'Do lab10' })).toBeVisible();
  14 | });
```