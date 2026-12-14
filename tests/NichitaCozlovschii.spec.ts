import { test, expect } from '@playwright/test';

test('the app loads and shows its heading', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'Daybreak Tasks' })
  ).toBeVisible();
});

test('the user can create a task', async ({ page }) => {
  await page.goto('/');

  await page.getByPlaceholder('What do you need to do?').fill('Test my first task');

  await page.getByRole('button', { name: 'Create Task' }).click();

  await expect(page.getByText('Test my first task')).toBeVisible();
});test('importance defaults to Medium', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('select').nth(0)).toHaveValue('Medium');
});

test('category defaults to Work', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('select').nth(1)).toHaveValue('Work');
});