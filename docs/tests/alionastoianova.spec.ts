test.use({
  screenshot: 'only-on-failure',
  trace: 'retain-on-failure',
  video: 'retain-on-failure',
});

import { test, expect } from '@playwright/test';

test('the app loads and shows its heading', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await expect(page.getByRole('heading', { name: 'Daybreak Tasks' })).toBeVisible();
});

test('a new task appears in the list', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await page.getByPlaceholder('What do you need to do?').fill('Buy milk');
  await page.getByRole('button', { name: 'Create Task' }).click();
  await expect(page.getByRole('heading', { name: 'Buy milk' })).toBeVisible();
});

test('a task can be marked as done', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  
  // 1. Создаем задачу
  await page.getByPlaceholder('What do you need to do?').fill('Wash dishes');
  await page.getByRole('button', { name: 'Create Task' }).click();

  // 2. Находим кнопку "Mark Done" у созданной задачи и кликаем
  const taskCard = page.locator('.task-item').filter({ hasText: 'Wash dishes' });
  await taskCard.getByRole('button', { name: 'Mark Done' }).click();

  // 3. Проверяем, что кнопка изменила текст на "Mark Undone" (задача выполнена)
  await expect(taskCard.getByRole('button', { name: 'Mark Undone' })).toBeVisible();
});

test('a task can be edited', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  
  await page.getByPlaceholder('What do you need to do?').fill('Old Title');
  await page.getByRole('button', { name: 'Create Task' }).click();

  const taskCard = page.locator('.task-item').filter({ hasText: 'Old Title' });
  await taskCard.getByRole('button', { name: 'Edit' }).click();

  // ИСПРАВЛЕНИЕ: Поле ввода появляется на странице, а не внутри карточки
  const editInput = page.locator('input[type="text"]').first(); 
  await editInput.fill('New Title');
  await taskCard.getByRole('button', { name: 'Save Changes' }).click();

  await expect(taskCard.getByRole('heading', { name: 'New Title' })).toBeVisible();
});

test('task has default importance Medium', async ({ page }) => {
  await page.goto('http://localhost:5173/');

  await page.getByPlaceholder('What do you need to do?').fill('Task with default importance');
  await page.getByRole('button', { name: 'Create Task' }).click();

  const taskCard = page.locator('.task-item').filter({ hasText: 'Task with default importance' });

  await expect(taskCard).toContainText('Importance: Medium');
});

// ШАГ 6: Тест, который упадет из-за бага в приложении (удаляются обе задачи)
test('deleting one of two same-title tasks leaves the other', async ({ page }) => {
  await page.goto('http://localhost:5173/');

  // 1. Создаем две задачи с одинаковым названием
  for (let i = 0; i < 2; i++) {
    await page.getByPlaceholder('What do you need to do?').fill('Call mom');
    await page.getByRole('button', { name: 'Create Task' }).click();
  }

  // 2. Проверяем, что создалось ровно 2 карточки
  await expect(page.locator('.task-item')).toHaveCount(2);

  // 3. Удаляем первую карточку
  await page.locator('.task-item').first()
    .getByRole('button', { name: 'Delete' }).click();

  // 4. Проверяем, что осталась ровно одна задача (ЗДЕСЬ БУДЕТ БАГ, ТЕСТ УПАДЕТ)
  await expect(page.locator('.task-item')).toHaveCount(1);
});