import { test, expect } from '@playwright/test';

// Подключаем сбор скриншотов и трейсов при падении
test.use({
  screenshot: 'only-on-failure',
  trace: 'retain-on-failure',
  video: 'retain-on-failure',
});

// Каждый тест начинается с открытия главной страницы
test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

// 1. Базовый тест (Шаг 2)
test('the app loads and shows its heading', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Daybreak Tasks' })).toBeVisible();
});

// 2. Базовый тест (Шаг 3)
test('a new task appears in the list', async ({ page }) => {
  await page.getByPlaceholder('What do you need to do?').fill('Buy milk');
  await page.getByRole('button', { name: 'Create Task' }).click();
  await expect(page.getByRole('heading', { name: 'Buy milk' })).toBeVisible();
});

// 3. Тест из меню (Вариант C - проверка Importance и Category)
test('a task shows its chosen importance and category', async ({ page }) => {
  // Выбираем High и Home (используем локаторы из подсказки препода)
  await page.locator('form select').first().selectOption('High');
  await page.locator('form select').nth(1).selectOption('Home');
  
  await page.getByPlaceholder('What do you need to do?').fill('Fix bike');
  await page.getByRole('button', { name: 'Create Task' }).click();
  
  const card = page.locator('.task-item').filter({ hasText: 'Fix bike' });
  await expect(card).toContainText('Importance: High');
  await expect(card).toContainText('Category: Home');
});

// 4. Тест из меню (Вариант D - проверка Mark Done)
test('marking a task done changes the button label', async ({ page }) => {
  await page.getByPlaceholder('What do you need to do?').fill('Walk dog');
  await page.getByRole('button', { name: 'Create Task' }).click();
  
  const card = page.locator('.task-item').filter({ hasText: 'Walk dog' });
  await card.getByRole('button', { name: 'Mark Done' }).click();
  await expect(card.getByRole('button', { name: 'Mark Undone' })).toBeVisible();
});

// 5. ТЕСТ, КОТОРЫЙ БУДЕТ ПАДАТЬ (Шаг 6 - баг с удалением)
test('deleting one of two same-title tasks leaves the other', async ({ page }) => {
  for (let i = 0; i < 2; i++) {
    await page.getByPlaceholder('What do you need to do?').fill('Call mom');
    await page.getByRole('button', { name: 'Create Task' }).click();
  }
  await expect(page.locator('.task-item')).toHaveCount(2);

  await page.locator('.task-item').first().getByRole('button', { name: 'Delete' }).click();

  // Тут тест упадет, так как приложение удаляет обе задачи
  await expect(page.locator('.task-item')).toHaveCount(1);
});