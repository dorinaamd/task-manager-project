
import { test, expect } from '@playwright/test';


test.use({
  screenshot: 'only-on-failure',
  trace: 'retain-on-failure',
  video: 'retain-on-failure',
});


// Test 1: Verificăm dacă aplicația se deschide
// și afișează titlul corect.
test('the app loads and shows its heading', async ({ page }) => {
  await page.goto('/');

  await expect(
    page.getByRole('heading', { name: 'Daybreak Tasks' })
  ).toBeVisible();
});

 // Test 2: Verificăm dacă o sarcină nouă
 // apare în lista de sarcini.
test('a new task appears in the list', async ({ page }) => {
  await page.goto('/');

  await page
    .getByPlaceholder('What do you need to do?')
    .fill('Buy milk');

  await page
    .getByRole('button', { name: 'Create Task' })
    .click();

  await expect(
    page.getByRole('heading', { name: 'Buy milk' })
  ).toBeVisible();
});


// Test 3: Importanța implicită trebuie să fie Medium.
test('task importance defaults to Medium', async ({ page }) => {
  await page.goto('/');

  const importance = page.locator('form select').first();

  await expect(importance).toHaveValue('Medium');
});

// Test 4: Categoria implicită trebuie să fie Work.
test('task category defaults to Work', async ({ page }) => {
  await page.goto('/');

  const category = page.locator('form select').nth(1);

  await expect(category).toHaveValue('Work');
});


// Test 5: Ștergerea unei sarcini duplicate
// trebuie să păstreze cealaltă sarcină.
test('deleting one of two same-title tasks leaves the other', async ({ page }) => {
  await page.goto('/');

  // Creăm două sarcini cu același titlu.
  for (let i = 0; i < 2; i++) {
    await page
      .getByPlaceholder('What do you need to do?')
      .fill('Call mom');

    await page
      .getByRole('button', { name: 'Create Task' })
      .click();
  }

  // Verificăm că există două sarcini.
  await expect(page.locator('.task-item')).toHaveCount(2);

  // Ștergem prima sarcină.
  await page
    .locator('.task-item')
    .first()
    .getByRole('button', { name: 'Delete' })
    .click();

  // Ar trebui să rămână o singură sarcină.
  await expect(page.locator('.task-item')).toHaveCount(1);
});
