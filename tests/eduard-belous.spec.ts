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
// R4: Importance defaults to Medium.
test('importance dropdown defaults to Medium ', async ({ page }) => {
  const importanceSelect = page.locator('form select').first();
  await expect(importanceSelect).toHaveValue('Medium');
});

// Mark Done changes the action button on the task card to Mark Undone.
test('clicking Mark Done changes button label to Mark Undone', async ({ page }) => {
  await page.getByPlaceholder('What do you need to do?').fill('Finish Lab 10');
  await page.getByRole('button', { name: 'Create Task' }).click();

  const taskCard = page.locator('.task-item').filter({ hasText: 'Finish Lab 10' });
  await taskCard.getByRole('button', { name: 'Mark Done' }).click();

  await expect(taskCard.getByRole('button', { name: 'Mark Undone' })).toBeVisible();
});
// Delete removes only the task you clicked.
test('deleting one of two same-title tasks leaves the other', async ({ page }) => {
  for (let i = 0; i < 2; i++) {
    await page.getByPlaceholder('What do you need to do?').fill('Call mom');
    await page.getByRole('button', { name: 'Create Task' }).click();
  }
  await expect(page.locator('.task-item')).toHaveCount(2);

  await page.locator('.task-item').first()
    .getByRole('button', { name: 'Delete' }).click();

  await expect(page.locator('.task-item')).toHaveCount(1);
});