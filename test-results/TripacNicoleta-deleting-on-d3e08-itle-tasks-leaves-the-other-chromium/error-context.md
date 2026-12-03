# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: TripacNicoleta.spec.ts >> deleting one of two same-title tasks leaves the other
- Location: tests\TripacNicoleta.spec.ts:67:1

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
  1   | 
  2   | import { test, expect } from '@playwright/test';
  3   | 
  4   | test.use({
  5   |   screenshot: 'only-on-failure',
  6   |   trace: 'retain-on-failure',
  7   |   video: 'retain-on-failure',
  8   | });
  9   | 
  10  | test.beforeEach(async ({ page }) => {
  11  |   await page.goto('/');
  12  | });
  13  | 
  14  | // TEST 1: Aplicația se deschide și afișează titlul.
  15  | test('the app loads and shows its heading', async ({ page }) => {
  16  |   await expect(
  17  |     page.getByRole('heading', { name: 'Daybreak Tasks' })
  18  |   ).toBeVisible();
  19  | });
  20  | 
  21  | // TEST 2: O sarcină nouă apare în listă.
  22  | test('a new task appears in the list', async ({ page }) => {
  23  |   await page.getByPlaceholder('What do you need to do?').fill('Buy milk');
  24  |   await page.getByRole('button', { name: 'Create Task' }).click();
  25  | 
  26  |   await expect(
  27  |     page.getByRole('heading', { name: 'Buy milk' })
  28  |   ).toBeVisible();
  29  | });
  30  | 
  31  | // TEST 3: Importanța implicită este Medium.
  32  | test('importance defaults to Medium', async ({ page }) => {
  33  |   await expect(page.getByRole('combobox').nth(0)).toHaveValue('Medium');
  34  | });
  35  | 
  36  | // TEST 4: Categoria implicită este Work.
  37  | test('category defaults to Work', async ({ page }) => {
  38  |   await expect(page.getByRole('combobox').nth(1)).toHaveValue('Work');
  39  | });
  40  | 
  41  | // TEST 5: O sarcină cu High și Home afișează valorile corecte.
  42  | test('a task created with High and Home shows both on its card', async ({ page }) => {
  43  |   await page.getByPlaceholder('What do you need to do?').fill('Clean the kitchen');
  44  |   await page.getByRole('combobox').nth(0).selectOption('High');
  45  |   await page.getByRole('combobox').nth(1).selectOption('Home');
  46  |   await page.getByRole('button', { name: 'Create Task' }).click();
  47  | 
  48  |   const card = page.locator('.task-item').filter({ hasText: 'Clean the kitchen' });
  49  | 
  50  |   await expect(card).toContainText('Importance: High');
  51  |   await expect(card).toContainText('Category: Home');
  52  | });
  53  | 
  54  | // TEST 6: Butonul Mark Done devine Mark Undone.
  55  | test('clicking Mark Done changes the button to Mark Undone', async ({ page }) => {
  56  |   await page.getByPlaceholder('What do you need to do?').fill('Water the plants');
  57  |   await page.getByRole('button', { name: 'Create Task' }).click();
  58  | 
  59  |   await page.getByRole('button', { name: 'Mark Done' }).click();
  60  | 
  61  |   await expect(
  62  |     page.getByRole('button', { name: 'Mark Undone' })
  63  |   ).toBeVisible();
  64  | });
  65  | 
  66  | // TEST 7: Ștergerea unei sarcini duplicate o păstrează pe cealaltă.
  67  | test('deleting one of two same-title tasks leaves the other', async ({ page }) => {
  68  |   for (let i = 0; i < 2; i++) {
  69  |     await page.getByPlaceholder('What do you need to do?').fill('Call mom');
  70  |     await page.getByRole('button', { name: 'Create Task' }).click();
  71  |   }
  72  | 
  73  |   await expect(page.locator('.task-item')).toHaveCount(2);
  74  | 
  75  |   await page.locator('.task-item').first()
  76  |     .getByRole('button', { name: 'Delete' }).click();
  77  | 
> 78  |   await expect(page.locator('.task-item')).toHaveCount(1);
      |                                            ^ Error: expect(locator).toHaveCount(expected) failed
  79  | });
  80  | 
  81  | // TEST 8 (PROPRIU): Sarcina rămâne după reîncărcarea paginii.
  82  | test('a created task is still there after reloading the page', async ({ page }) => {
  83  |   await page.getByPlaceholder('What do you need to do?').fill('Read a chapter');
  84  |   await page.getByRole('button', { name: 'Create Task' }).click();
  85  | 
  86  |   await page.reload();
  87  | 
  88  |   await expect(
  89  |     page.getByRole('heading', { name: 'Read a chapter' })
  90  |   ).toBeVisible();
  91  | });
  92  | 
  93  | // TEST 9 (PROPRIU): Filtrarea afișează doar sarcinile din categoria Home.
  94  | test('filtering by Home shows only the Home task', async ({ page }) => {
  95  |   await page.getByPlaceholder('What do you need to do?').fill('Send email');
  96  |   await page.getByRole('combobox').nth(1).selectOption('Work');
  97  |   await page.getByRole('button', { name: 'Create Task' }).click();
  98  | 
  99  |   await page.getByPlaceholder('What do you need to do?').fill('Fix lamp');
  100 |   await page.getByRole('combobox').nth(1).selectOption('Home');
  101 |   await page.getByRole('button', { name: 'Create Task' }).click();
  102 | 
  103 |   await page.locator('.filter-sort select').first().selectOption('Home');
  104 | 
  105 |   await expect(page.locator('.task-item')).toHaveCount(1);
  106 | });
  107 | 
  108 | // TEST 10 (PROPRIU): Câmpul titlului se golește după creare.
  109 | test('the title input is cleared after creating a task', async ({ page }) => {
  110 |   const titleInput = page.getByPlaceholder('What do you need to do?');
  111 | 
  112 |   await titleInput.fill('Study programming');
  113 |   await page.getByRole('button', { name: 'Create Task' }).click();
  114 | 
  115 |   await expect(titleInput).toBeEmpty();
  116 | });
  117 | 
```