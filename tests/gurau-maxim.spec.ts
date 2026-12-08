import { test, expect } from '@playwright/test';

test.use({ screenshot: 'only-on-failure', trace: 'retain-on-failure', video: 'retain-on-failure' });

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('The app loads and shows the Daybreak Tasks heading', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Daybreak Tasks', exact: true })).toBeVisible();
});

test('A newly created task appears in the list', async ({ page }) => {
  await page.getByPlaceholder('What do you need to do?').fill('Read chapter');
  await page.getByRole('button', { name: 'Create Task', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Read chapter', exact: true })).toBeVisible();
});

test('Importance defaults to Medium', async ({ page }) => {
  // R4: verify both the initial selection and the saved task.
  // Selects have no accessible labels; the first combobox is Importance.
  await expect(page.getByRole('combobox').nth(0)).toHaveValue('Medium');
  await page.getByPlaceholder('What do you need to do?').fill('Default importance');
  await page.getByRole('button', { name: 'Create Task', exact: true }).click();
  await expect(page.getByText('Importance: Medium', { exact: true })).toBeVisible();
});

test('Category defaults to Work', async ({ page }) => {
  // R5: the second combobox is Category (there is no associated label).
  await expect(page.getByRole('combobox').nth(1)).toHaveValue('Work');
  await page.getByPlaceholder('What do you need to do?').fill('Default category');
  await page.getByRole('button', { name: 'Create Task', exact: true }).click();
  await expect(page.getByText('Category: Work', { exact: true })).toBeVisible();
});

test('Deleting one of two tasks with the same title leaves the other task', async ({ page }) => {
  // Intentional red test: BUG-01; delete must identify one task, not every matching title.
  for (let i = 0; i < 2; i++) {
    await page.getByPlaceholder('What do you need to do?').fill('Call mom');
    await page.getByRole('button', { name: 'Create Task', exact: true }).click();
  }
  await expect(page.getByRole('heading', { name: 'Call mom', exact: true })).toHaveCount(2);
  await page.getByRole('button', { name: 'Delete', exact: true }).first().click();
  await expect(page.getByRole('heading', { name: 'Call mom', exact: true })).toHaveCount(1);
});
