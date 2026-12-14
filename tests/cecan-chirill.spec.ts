import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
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