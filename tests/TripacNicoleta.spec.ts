
import { test, expect } from '@playwright/test';

test.use({
  screenshot: 'only-on-failure',
  trace: 'retain-on-failure',
  video: 'retain-on-failure',
});

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

// TEST 1: Aplicația se deschide și afișează titlul.
test('the app loads and shows its heading', async ({ page }) => {
  await expect(
    page.getByRole('heading', { name: 'Daybreak Tasks' })
  ).toBeVisible();
});

// TEST 2: O sarcină nouă apare în listă.
test('a new task appears in the list', async ({ page }) => {
  await page.getByPlaceholder('What do you need to do?').fill('Buy milk');
  await page.getByRole('button', { name: 'Create Task' }).click();

  await expect(
    page.getByRole('heading', { name: 'Buy milk' })
  ).toBeVisible();
});

// TEST 3: Importanța implicită este Medium.
test('importance defaults to Medium', async ({ page }) => {
  await expect(page.getByRole('combobox').nth(0)).toHaveValue('Medium');
});

// TEST 4: Categoria implicită este Work.
test('category defaults to Work', async ({ page }) => {
  await expect(page.getByRole('combobox').nth(1)).toHaveValue('Work');
});

// TEST 5: O sarcină cu High și Home afișează valorile corecte.
test('a task created with High and Home shows both on its card', async ({ page }) => {
  await page.getByPlaceholder('What do you need to do?').fill('Clean the kitchen');
  await page.getByRole('combobox').nth(0).selectOption('High');
  await page.getByRole('combobox').nth(1).selectOption('Home');
  await page.getByRole('button', { name: 'Create Task' }).click();

  const card = page.locator('.task-item').filter({ hasText: 'Clean the kitchen' });

  await expect(card).toContainText('Importance: High');
  await expect(card).toContainText('Category: Home');
});

// TEST 6: Butonul Mark Done devine Mark Undone.
test('clicking Mark Done changes the button to Mark Undone', async ({ page }) => {
  await page.getByPlaceholder('What do you need to do?').fill('Water the plants');
  await page.getByRole('button', { name: 'Create Task' }).click();

  await page.getByRole('button', { name: 'Mark Done' }).click();

  await expect(
    page.getByRole('button', { name: 'Mark Undone' })
  ).toBeVisible();
});

// TEST 7: Ștergerea unei sarcini duplicate o păstrează pe cealaltă.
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

// TEST 8 (PROPRIU): Sarcina rămâne după reîncărcarea paginii.
test('a created task is still there after reloading the page', async ({ page }) => {
  await page.getByPlaceholder('What do you need to do?').fill('Read a chapter');
  await page.getByRole('button', { name: 'Create Task' }).click();

  await page.reload();

  await expect(
    page.getByRole('heading', { name: 'Read a chapter' })
  ).toBeVisible();
});

// TEST 9 (PROPRIU): Filtrarea afișează doar sarcinile din categoria Home.
test('filtering by Home shows only the Home task', async ({ page }) => {
  await page.getByPlaceholder('What do you need to do?').fill('Send email');
  await page.getByRole('combobox').nth(1).selectOption('Work');
  await page.getByRole('button', { name: 'Create Task' }).click();

  await page.getByPlaceholder('What do you need to do?').fill('Fix lamp');
  await page.getByRole('combobox').nth(1).selectOption('Home');
  await page.getByRole('button', { name: 'Create Task' }).click();

  await page.locator('.filter-sort select').first().selectOption('Home');

  await expect(page.locator('.task-item')).toHaveCount(1);
});

// TEST 10 (PROPRIU): Câmpul titlului se golește după creare.
test('the title input is cleared after creating a task', async ({ page }) => {
  const titleInput = page.getByPlaceholder('What do you need to do?');

  await titleInput.fill('Study programming');
  await page.getByRole('button', { name: 'Create Task' }).click();

  await expect(titleInput).toBeEmpty();
});
