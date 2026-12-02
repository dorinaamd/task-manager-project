import { test, expect } from '@playwright/test';

// Сохранять доказательства только для упавших тестов: скриншот, trace, видео
test.use({
  screenshot: 'only-on-failure',
  trace: 'retain-on-failure',
  video: 'retain-on-failure',
});

// Перед каждым тестом открываем приложение
test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('приложение загружается и показывает заголовок', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Daybreak Tasks' })).toBeVisible();
});

test('новая задача появляется в списке', async ({ page }) => {
  await page.getByPlaceholder('What do you need to do?').fill('Купить молоко');
  await page.getByRole('button', { name: 'Create Task' }).click();

  await expect(page.getByRole('heading', { name: 'Купить молоко' })).toBeVisible();
});

// R4: важность по умолчанию — Medium
test('важность по умолчанию — Medium', async ({ page }) => {
  await expect(page.locator('form select').first()).toHaveValue('Medium');
});

// C: выбранные важность и категория отображаются на карточке
test('задача с важностью High и категорией Home показывает обе на карточке', async ({ page }) => {
  await page.getByPlaceholder('What do you need to do?').fill('Убрать на кухне');
  await page.locator('form select').first().selectOption('High');
  await page.locator('form select').nth(1).selectOption('Home');
  await page.getByRole('button', { name: 'Create Task' }).click();

  const card = page.locator('.task-item').filter({ hasText: 'Убрать на кухне' });
  await expect(card).toContainText('Importance: High');
  await expect(card).toContainText('Category: Home');
});

// Delete удаляет только ту задачу, на которой нажали кнопку.
test('удаление одной из двух задач с одинаковым названием оставляет другую', async ({ page }) => {
  // Создаём две задачи с одинаковым названием
  for (let i = 0; i < 2; i++) {
    await page.getByPlaceholder('What do you need to do?').fill('Позвонить маме');
    await page.getByRole('button', { name: 'Create Task' }).click();
  }
  // Проверяем подготовку: задач действительно две
  await expect(page.locator('.task-item')).toHaveCount(2);

  // Нажимаем Delete на первой карточке
  await page.locator('.task-item').first()
    .getByRole('button', { name: 'Delete' }).click();

  // Ожидаем, что осталась ровно одна задача
  await expect(page.locator('.task-item')).toHaveCount(1);
});
