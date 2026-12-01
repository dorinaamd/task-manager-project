# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: docs/tests/alionastoianova.spec.ts >> deleting one of two same-title tasks leaves the other
- Location: docs/tests/alionastoianova.spec.ts:65:1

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
  1  | test.use({
  2  |   screenshot: 'only-on-failure',
  3  |   trace: 'retain-on-failure',
  4  |   video: 'retain-on-failure',
  5  | });
  6  | 
  7  | import { test, expect } from '@playwright/test';
  8  | 
  9  | test('the app loads and shows its heading', async ({ page }) => {
  10 |   await page.goto('http://localhost:5173/');
  11 |   await expect(page.getByRole('heading', { name: 'Daybreak Tasks' })).toBeVisible();
  12 | });
  13 | 
  14 | test('a new task appears in the list', async ({ page }) => {
  15 |   await page.goto('http://localhost:5173/');
  16 |   await page.getByPlaceholder('What do you need to do?').fill('Buy milk');
  17 |   await page.getByRole('button', { name: 'Create Task' }).click();
  18 |   await expect(page.getByRole('heading', { name: 'Buy milk' })).toBeVisible();
  19 | });
  20 | 
  21 | test('a task can be marked as done', async ({ page }) => {
  22 |   await page.goto('http://localhost:5173/');
  23 |   
  24 |   // 1. Создаем задачу
  25 |   await page.getByPlaceholder('What do you need to do?').fill('Wash dishes');
  26 |   await page.getByRole('button', { name: 'Create Task' }).click();
  27 | 
  28 |   // 2. Находим кнопку "Mark Done" у созданной задачи и кликаем
  29 |   const taskCard = page.locator('.task-item').filter({ hasText: 'Wash dishes' });
  30 |   await taskCard.getByRole('button', { name: 'Mark Done' }).click();
  31 | 
  32 |   // 3. Проверяем, что кнопка изменила текст на "Mark Undone" (задача выполнена)
  33 |   await expect(taskCard.getByRole('button', { name: 'Mark Undone' })).toBeVisible();
  34 | });
  35 | 
  36 | test('a task can be edited', async ({ page }) => {
  37 |   await page.goto('http://localhost:5173/');
  38 |   
  39 |   await page.getByPlaceholder('What do you need to do?').fill('Old Title');
  40 |   await page.getByRole('button', { name: 'Create Task' }).click();
  41 | 
  42 |   const taskCard = page.locator('.task-item').filter({ hasText: 'Old Title' });
  43 |   await taskCard.getByRole('button', { name: 'Edit' }).click();
  44 | 
  45 |   // ИСПРАВЛЕНИЕ: Поле ввода появляется на странице, а не внутри карточки
  46 |   const editInput = page.locator('input[type="text"]').first(); 
  47 |   await editInput.fill('New Title');
  48 |   await taskCard.getByRole('button', { name: 'Save Changes' }).click();
  49 | 
  50 |   await expect(taskCard.getByRole('heading', { name: 'New Title' })).toBeVisible();
  51 | });
  52 | 
  53 | test('task has default importance Medium', async ({ page }) => {
  54 |   await page.goto('http://localhost:5173/');
  55 | 
  56 |   await page.getByPlaceholder('What do you need to do?').fill('Task with default importance');
  57 |   await page.getByRole('button', { name: 'Create Task' }).click();
  58 | 
  59 |   const taskCard = page.locator('.task-item').filter({ hasText: 'Task with default importance' });
  60 | 
  61 |   await expect(taskCard).toContainText('Importance: Medium');
  62 | });
  63 | 
  64 | // ШАГ 6: Тест, который упадет из-за бага в приложении (удаляются обе задачи)
  65 | test('deleting one of two same-title tasks leaves the other', async ({ page }) => {
  66 |   await page.goto('http://localhost:5173/');
  67 | 
  68 |   // 1. Создаем две задачи с одинаковым названием
  69 |   for (let i = 0; i < 2; i++) {
  70 |     await page.getByPlaceholder('What do you need to do?').fill('Call mom');
  71 |     await page.getByRole('button', { name: 'Create Task' }).click();
  72 |   }
  73 | 
  74 |   // 2. Проверяем, что создалось ровно 2 карточки
  75 |   await expect(page.locator('.task-item')).toHaveCount(2);
  76 | 
  77 |   // 3. Удаляем первую карточку
  78 |   await page.locator('.task-item').first()
  79 |     .getByRole('button', { name: 'Delete' }).click();
  80 | 
  81 |   // 4. Проверяем, что осталась ровно одна задача (ЗДЕСЬ БУДЕТ БАГ, ТЕСТ УПАДЕТ)
> 82 |   await expect(page.locator('.task-item')).toHaveCount(1);
     |                                            ^ Error: expect(locator).toHaveCount(expected) failed
  83 | });
```