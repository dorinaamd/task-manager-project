import { test, expect } from '@playwright/test';

test.use({
  screenshot: 'only-on-failure',
  trace: 'retain-on-failure',
  video: 'retain-on-failure',
});

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('the app loads and shows its heading', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Daybreak Tasks' })).toBeVisible();
});

test('a new task appears in the list', async ({ page }) => {
  await page.getByPlaceholder('What do you need to do?').fill('Buy milk');
  await page.getByRole('button', { name: 'Create Task' }).click();
  await expect(page.getByRole('heading', { name: 'Buy milk' })).toBeVisible();
});

test('importance defaults to Medium', async ({ page }) => {
  const importance = page.locator('form select').first();
  await expect(importance).toHaveValue('Medium');
});

test('marking a task done changes the button to Mark Undone', async ({ page }) => {
  await page.getByPlaceholder('What do you need to do?').fill('Walk the dog');
  await page.getByRole('button', { name: 'Create Task' }).click();
  const card = page.locator('.task-item').filter({ hasText: 'Walk the dog' });
  await card.getByRole('button', { name: 'Mark Done' }).click();
  await expect(card.getByRole('button', { name: 'Mark Undone' })).toBeVisible();
});

test('deleting one of two same-title tasks leaves the other', async ({ page }) => {
  for (let i = 0; i < 2; i++) {
    await page.getByPlaceholder('What do you need to do?').fill('Call mom');
    await page.getByRole('button', { name: 'Create Task' }).click();
  }
  await expect(page.locator('.task-item')).toHaveCount(2);
  await page.locator('.task-item').first().getByRole('button', { name: 'Delete' }).click();
  await expect(page.locator('.task-item')).toHaveCount(1);
});