
import { test, expect } from '@playwright/test';

test('Pagina Daybreak Tasks se afiseaza corect', async ({ page }) => {
  await page.goto('/');

  await expect(
    page.getByRole('heading', { name: 'Daybreak Tasks' })
  ).toBeVisible();
});

test('TC-02: Crearea unei sarcini noi', async ({ page }) => {
  await page.goto('/');

  await page.getByPlaceholder('What do you need to do?')
    .fill('Buy milk');

  await page.getByRole('button', { name: 'Create Task' })
    .click();

  await expect(
    page.getByRole('heading', { name: 'Buy milk' })
  ).toBeVisible();
});

test('TC-03: Nu se poate crea o sarcina fara titlu (R1)', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Create Task' })
    .click();

  await expect(page.locator('.task-item')).toHaveCount(0);
});

test('TC-04: Titlul incepe cu litera mare (R6)', async ({ page }) => {
  await page.goto('/');

  await page.getByPlaceholder('What do you need to do?')
    .fill('buy milk');

  await page.getByRole('button', { name: 'Create Task' })
    .click();

  await expect(
    page.getByRole('heading', { name: 'Buy milk', exact: true })
  ).toBeVisible();
});

test('TC-05: Importanta implicita este Medium (R4)', async ({ page }) => {
  await page.goto('/');

  const importance = page.locator('form select').nth(0);

  await expect(importance).toHaveValue('Medium');
});

test('TC-06: Categoria implicita este Work (R5)', async ({ page }) => {
  await page.goto('/');

  const category = page.locator('form select').nth(1);

  await expect(category).toHaveValue('Work');
});

test('TC-07: Descrierea este optionala (R2)', async ({ page }) => {
  await page.goto('/');

  await page.getByPlaceholder('What do you need to do?')
    .fill('Study for exam');

  // Nu completam campul pentru descriere
  await page.getByRole('button', { name: 'Create Task' })
    .click();

  await expect(
    page.getByRole('heading', { name: 'Study for exam' })
  ).toBeVisible();
});

test('TC-08: Sarcina este nefinalizata implicit (R3)', async ({ page }) => {
  await page.goto('/');

  await page.getByPlaceholder('What do you need to do?')
    .fill('Finish homework');

  await page.getByRole('button', { name: 'Create Task' })
    .click();

  const task = page.locator('.task-item').filter({
    hasText: 'Finish homework'
  });

  await expect(task).toBeVisible();

  await expect(
    task.getByRole('button', { name: 'Mark Done' })
  ).toBeVisible();
});

test('TC-09: Marcarea unei sarcini ca finalizata', async ({ page }) => {
  await page.goto('/');

  await page.getByPlaceholder('What do you need to do?')
    .fill('Complete project');

  await page.getByRole('button', { name: 'Create Task' })
    .click();

  const task = page.locator('.task-item').filter({
    hasText: 'Complete project'
  });

  await task.getByRole('button', { name: 'Mark Done' })
    .click();

  await expect(
    task.getByRole('button', { name: 'Mark Undone' })
  ).toBeVisible();
});

test('TC-10: Editarea titlului unei sarcini', async ({ page }) => {
  await page.goto('/');

  // Cream o sarcina
  await page.getByPlaceholder('What do you need to do?')
    .fill('Read book');

  await page.getByRole('button', { name: 'Create Task' })
    .click();

  // Identificam sarcina
  const task = page.locator('.task-item').filter({
    hasText: 'Read book'
  });

  await expect(task).toBeVisible();

  // Apasam Edit
  await task.getByRole('button', { name: 'Edit' })
    .click();

  // Identificam formularul de editare
  const editForm = page.locator('.task-item')
    .filter({ has: page.getByPlaceholder('Title') });

  // Modificam titlul
  await editForm.getByPlaceholder('Title')
    .fill('Read two books');

  // Salvam modificarile
  await editForm.getByRole('button', { name: 'Save Changes' })
    .click();

  // Verificam noul titlu
  await expect(
    page.getByRole('heading', {
      name: 'Read two books',
      exact: true
    })
  ).toBeVisible();
});

test('TC-11: Stergerea unei singure sarcini cu titlu duplicat', async ({ page }) => {
  await page.goto('/');

  // Cream prima sarcina
  await page.getByPlaceholder('What do you need to do?')
    .fill('Call mom');

  await page.getByRole('button', { name: 'Create Task' })
    .click();

  // Cream a doua sarcina cu acelasi titlu
  await page.getByPlaceholder('What do you need to do?')
    .fill('Call mom');

  await page.getByRole('button', { name: 'Create Task' })
    .click();

  // Verificam ca exista doua sarcini
  await expect(page.locator('.task-item')).toHaveCount(2);

  // Stergem doar prima sarcina
  await page.locator('.task-item').first()
    .getByRole('button', { name: 'Delete' })
    .click();

  // Ar trebui sa ramana o singura sarcina
  await expect(page.locator('.task-item')).toHaveCount(1);
});
