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
  
  
  await page.getByPlaceholder('What do you need to do?').fill('Wash dishes');
  await page.getByRole('button', { name: 'Create Task' }).click();

  const taskCard = page.locator('.task-item').filter({ hasText: 'Wash dishes' });
  await taskCard.getByRole('button', { name: 'Mark Done' }).click();

  await expect(taskCard.getByRole('button', { name: 'Mark Undone' })).toBeVisible();
});
test('a task can be edited', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  
  await page.getByPlaceholder('What do you need to do?').fill('Old Title');
  await page.getByRole('button', { name: 'Create Task' }).click();

  const taskCard = page.locator('.task-item').filter({ hasText: 'Old Title' });
  await taskCard.getByRole('button', { name: 'Edit' }).click();

  const editInput = taskCard.locator('input[type="text"]');
  await editInput.fill('New Title');
  await taskCard.getByRole('button', { name: 'Save Changes' }).click();

  await expect(taskCard.getByRole('heading', { name: 'New Title' })).toBeVisible();
});
// R4: Importance defaults to Medium.
test('R4: Importance defaults to Medium', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await page.getByPlaceholder('What do you need to do?').fill('Test default importance');
  await page.getByRole('button', { name: 'Create Task' }).click();

  const taskCard = page.locator('.task-item').filter({ hasText: 'Test default importance' });
  // Проверяем текст внутри карточки
  await expect(taskCard).toContainText('Importance: Medium');
});
// R5: Button changes to Mark Undone.
test('R5: Task can be marked as done', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await page.getByPlaceholder('What do you need to do?').fill('Task to complete');
  await page.getByRole('button', { name: 'Create Task' }).click();

  const taskCard = page.locator('.task-item').filter({ hasText: 'Task to complete' });
  await taskCard.getByRole('button', { name: 'Mark Done' }).click();
  
  await expect(taskCard.getByRole('button', { name: 'Mark Undone' })).toBeVisible();
});
test('deleting one of two same-title tasks leaves the other', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  
  // Создаем две одинаковые задачи
  for (let i = 0; i < 2; i++) {
    await page.getByPlaceholder('What do you need to do?').fill('Same Task');
    await page.getByRole('button', { name: 'Create Task' }).click();
  }
  
  await expect(page.locator('.task-item')).toHaveCount(2);
  
  // Удаляем первую
  await page.locator('.task-item').first().getByRole('button', { name: 'Delete' }).click();
  
  // Ожидаем, что останется 1, но из-за бага удалятся обе (останется 0)
  await expect(page.locator('.task-item')).toHaveCount(1);
});
test.use({
  screenshot: 'only-on-failure',
  trace: 'retain-on-failure',
  video: 'retain-on-failure',
});