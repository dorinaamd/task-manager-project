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
test('importance defaults to Medium', async ({ page }) => {
  await expect(page.getByRole('combobox').nth(0)).toHaveValue('Medium');
});

// R5: Category defaults to Work.
test('category defaults to Work', async ({ page }) => {
  await expect(page.getByRole('combobox').nth(1)).toHaveValue('Work');
});

// C: a task created with High and Home shows both on its card.
test('a task created with High and Home shows both on its card', async ({ page }) => {
  await page.getByPlaceholder('What do you need to do?').fill('Clean the kitchen');
  await page.getByRole('combobox').nth(0).selectOption('High');
  await page.getByRole('combobox').nth(1).selectOption('Home');
  await page.getByRole('button', { name: 'Create Task' }).click();

  const card = page.locator('.task-item').filter({ hasText: 'Clean the kitchen' });
  await expect(card).toContainText('Importance: High');
  await expect(card).toContainText('Category: Home');
});

// D: Mark Done changes the button to Mark Undone.
test('clicking Mark Done changes the button to Mark Undone', async ({ page }) => {
  await page.getByPlaceholder('What do you need to do?').fill('Water the plants');
  await page.getByRole('button', { name: 'Create Task' }).click();

  await page.getByRole('button', { name: 'Mark Done' }).click();

  await expect(page.getByRole('button', { name: 'Mark Undone' })).toBeVisible();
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

// E: filtering by Home leaves only the Home task.
test('filtering by Home leaves exactly one card', async ({ page }) => {
  await page.getByPlaceholder('What do you need to do?').fill('Write report');
  await page.getByRole('combobox').nth(1).selectOption('Work');
  await page.getByRole('button', { name: 'Create Task' }).click();

  await page.getByPlaceholder('What do you need to do?').fill('Wash dishes');
  await page.getByRole('combobox').nth(1).selectOption('Home');
  await page.getByRole('button', { name: 'Create Task' }).click();

  await page.getByRole('combobox').nth(2).selectOption('Home');

  await expect(page.locator('.task-item')).toHaveCount(1);
});

// F: a created task is still there after reload.
test('a task is still there after reloading the page', async ({ page }) => {
  await page.getByPlaceholder('What do you need to do?').fill('Pay the bills');
  await page.getByRole('button', { name: 'Create Task' }).click();

  await page.reload();

  await expect(page.getByRole('heading', { name: 'Pay the bills' })).toBeVisible();
});

// The title box is empty after a task is created.
test('the title box is empty after creating a task', async ({ page }) => {
  await page.getByPlaceholder('What do you need to do?').fill('Read a book');
  await page.getByRole('button', { name: 'Create Task' }).click();

  await expect(page.getByPlaceholder('What do you need to do?')).toBeEmpty();
});