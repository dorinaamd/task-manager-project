import { test, expect } from '@playwright/test';

test.use({
  screenshot: 'only-on-failure',
  trace: 'retain-on-failure',
  video: 'retain-on-failure',
});

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('приложение открывается и показывает заголовок', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Daybreak Tasks' })).toBeVisible();
});

test('пользователь может создать новую задачу', async ({ page }) => {
  await page.getByPlaceholder('What do you need to do?').fill('Купить молоко');
  await page.getByRole('button', { name: 'Create Task' }).click();

  await expect(page.getByText('Купить молоко')).toBeVisible();
});

test('пользователь может удалить задачу', async ({ page }) => {
  await page.getByPlaceholder('What do you need to do?').fill('Удалить эту задачу');
  await page.getByRole('button', { name: 'Create Task' }).click();

  const task = page.locator('.bg-slate-100').filter({ hasText: 'Удалить эту задачу' });
  await task.getByRole('button', { name: 'Delete' }).click();

  await expect(page.getByText('Удалить эту задачу')).toHaveCount(0);
});

test('пользователь может отметить задачу как выполненную', async ({ page }) => {
  await page.getByPlaceholder('What do you need to do?').fill('Проверить выполнение');
  await page.getByRole('button', { name: 'Create Task' }).click();

  await page.getByRole('button', { name: 'Mark Done' }).click();

  await expect(page.getByRole('button', { name: 'Mark Undone' })).toBeVisible();
});

test('пользователь может редактировать задачу', async ({ page }) => {
  await page.getByPlaceholder('What do you need to do?').fill('Старая задача');
  await page.getByRole('button', { name: 'Create Task' }).click();

  await page.getByRole('button', { name: 'Edit' }).click();

  // Здесь проверим возможность изменения названия задачи
  await expect(page.locator('input[value="Старая задача"]')).toBeVisible();
});

test('ошибка: удаление задач с одинаковыми названиями', async ({ page }) => {
  const title = 'Одинаковая задача';

  await page.getByPlaceholder('What do you need to do?').fill(title);
  await page.getByRole('button', { name: 'Create Task' }).click();

  await page.getByPlaceholder('What do you need to do?').fill(title);
  await page.getByRole('button', { name: 'Create Task' }).click();

  await page.getByRole('button', { name: 'Delete' }).first().click();

  await expect(page.getByText(title)).toHaveCount(1);
});