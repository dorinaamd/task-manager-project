import { test, expect } from '@playwright/test';

// Keep evidence only when a test fails: screenshot, trace and video.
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

// R4: Importance is set to Medium by default.
test('importance is Medium by default', async ({ page }) => {
  await expect(page.locator('form select').first()).toHaveValue('Medium');
});

// R5: Category is set to Work by default.
test('category is Work by default', async ({ page }) => {
  await expect(page.locator('form select').nth(1)).toHaveValue('Work');
});

// Menu C: the card shows the importance and category that were chosen.
test('a task created as High / Home shows High and Home on its card', async ({ page }) => {
  await page.getByPlaceholder('What do you need to do?').fill('Clean the kitchen');
  await page.locator('form select').first().selectOption('High');
  await page.locator('form select').nth(1).selectOption('Home');
  await page.getByRole('button', { name: 'Create Task' }).click();
  const card = page.locator('.task-item').filter({ hasText: 'Clean the kitchen' });
  await expect(card).toContainText('Importance: High');
  await expect(card).toContainText('Category: Home');
});

// Menu D: Mark Done turns the button into Mark Undone.
test('Mark Done changes the button to Mark Undone', async ({ page }) => {
  await page.getByPlaceholder('What do you need to do?').fill('Pay rent');
  await page.getByRole('button', { name: 'Create Task' }).click();
  const card = page.locator('.task-item').filter({ hasText: 'Pay rent' });
  await card.getByRole('button', { name: 'Mark Done' }).click();
  await expect(card.getByRole('button', { name: 'Mark Undone' })).toBeVisible();
});

// Menu E: filtering by Home leaves exactly the Home task.
test('filtering by Home leaves exactly one card', async ({ page }) => {
  await page.getByPlaceholder('What do you need to do?').fill('Write report');
  await page.getByRole('button', { name: 'Create Task' }).click();
  await page.getByPlaceholder('What do you need to do?').fill('Water plants');
  await page.locator('form select').nth(1).selectOption('Home');
  await page.getByRole('button', { name: 'Create Task' }).click();
  await page.locator('.filter-sort select').first().selectOption('Home');
  await expect(page.locator('.task-item')).toHaveCount(1);
  await expect(page.locator('.task-item')).toContainText('Water plants');
});

// Delete removes only the task you clicked. Expected to FAIL: the app deletes by title.
test('deleting one of two same-title tasks leaves the other one', async ({ page }) => {
  for (let i = 0; i < 2; i++) {
    await page.getByPlaceholder('What do you need to do?').fill('Call mom');
    await page.getByRole('button', { name: 'Create Task' }).click();
  }
  await expect(page.locator('.task-item')).toHaveCount(2);
  await page.locator('.task-item').first().getByRole('button', { name: 'Delete' }).click();
  await expect(page.locator('.task-item')).toHaveCount(1);
});
