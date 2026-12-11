import { test, expect, type Page } from '@playwright/test';

test.use({ screenshot: 'only-on-failure', trace: 'retain-on-failure', video: 'retain-on-failure' });

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

async function createTask(page: Page, title: string, note = '') {
  await page.getByPlaceholder('What do you need to do?').fill(title);
  if (note) await page.getByPlaceholder('Add a note (optional)').fill(note);
  await page.getByRole('button', { name: 'Create Task' }).click();
}

test('Daybreak Tasks displays its main heading', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Daybreak Tasks');
});

test('a newly created task appears in the list', async ({ page }) => {
  await createTask(page, 'Rezerva sala');
  await expect(page.getByRole('heading', { name: 'Rezerva sala' })).toBeVisible();
});

// R4
test('a new task has Medium importance by default', async ({ page }) => {
  await createTask(page, 'Verifica agenda');
  await expect(page.locator('.task-item')).toContainText('Importance: Medium');
});

// R5
test('a new task belongs to Work by default', async ({ page }) => {
  await createTask(page, 'Trimite invitatia');
  await expect(page.locator('.task-item')).toContainText('Category: Work');
});

test('deleting the first of two same-title tasks keeps the second', async ({ page }) => {
  await createTask(page, 'Sedinta', 'Ora 09');
  await createTask(page, 'Sedinta', 'Ora 15');
  const cards = page.locator('.task-item');
  await expect(cards).toHaveCount(2);
  await cards.filter({ hasText: 'Ora 09' }).getByRole('button', { name: 'Delete' }).click();
  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText('Ora 15');
});
