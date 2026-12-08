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

// R1, R4 & R5 (Menu C): choosing High importance and Home category displays both selected values on the task card.
test('creating a High importance Home task shows both values on its card', async ({ page }) => {
  await page.getByPlaceholder('What do you need to do?').fill('Pay electricity bill');
  await page.locator('form select').first().selectOption('High');
  await page.locator('form select').nth(1).selectOption('Home');
  await page.getByRole('button', { name: 'Create Task' }).click();

  const taskCard = page.locator('.task-item').filter({ hasText: 'Pay electricity bill' });
  await expect(taskCard).toContainText('Importance: High');
  await expect(taskCard).toContainText('Category: Home');
});

// R3 & Feature 4 (Menu D): a new task starts incomplete and clicking Mark Done changes its button to Mark Undone.
test('clicking Mark Done changes the task button to Mark Undone', async ({ page }) => {
  await page.getByPlaceholder('What do you need to do?').fill('Prepare test cases');
  await page.getByRole('button', { name: 'Create Task' }).click();

  const taskCard = page.locator('.task-item').filter({ hasText: 'Prepare test cases' });
  await taskCard.getByRole('button', { name: 'Mark Done' }).click();

  await expect(taskCard.getByRole('button', { name: 'Mark Undone' })).toBeVisible();
});

// Feature 2 (Delete): Delete removes only the task you clicked.
test('deleting one of two same-title tasks leaves the other', async ({ page }) => {
  for (let i = 0; i < 2; i++) {
    await page.getByPlaceholder('What do you need to do?').fill('Call mom');
    await page.getByRole('button', { name: 'Create Task' }).click();
  }
  await expect(page.locator('.task-item')).toHaveCount(2);

  await page
    .locator('.task-item')
    .first()
    .getByRole('button', { name: 'Delete' })
    .click();

  await expect(page.locator('.task-item')).toHaveCount(1);
});
