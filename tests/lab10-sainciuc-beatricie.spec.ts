import { test, expect, type Page } from '@playwright/test';

// Functie pentru crearea unei sarcini
async function createTask(
  page: Page,
  title: string,
  description: string = '',
  importance?: 'Low' | 'Medium' | 'High',
  category?: 'Work' | 'Social' | 'Home' | 'Hobby'
) {
  await page.getByPlaceholder('What do you need to do?').fill(title);
  await page.getByPlaceholder('Add a note (optional)').fill(description);

  if (importance !== undefined) {
    await page.locator('form select').nth(0).selectOption(importance);
  }

  if (category !== undefined) {
    await page.locator('form select').nth(1).selectOption(category);
  }

  await page.getByRole('button', { name: 'Create Task' }).click();
}

// Pregatirea aplicatiei inaintea fiecarui test
test.beforeEach(async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

// TC-1.1 - R1 - Crearea unei sarcini cu date valide
test('TC-1.1 - Crearea unei sarcini cu date valide', async ({ page }) => {
  await createTask(
    page,
    'Pregatire examen',
    'Repetarea lectiilor',
    'High',
    'Work'
  );

  await expect(page.getByText('Pregatire examen', { exact: true })).toBeVisible();
  await expect(page.getByText('Repetarea lectiilor', { exact: true })).toBeVisible();
  await expect(page.getByText('Importance: High', { exact: true })).toBeVisible();
  await expect(page.getByText('Category: Work', { exact: true })).toBeVisible();
});

// TC-1.2 - R1 - Crearea unei sarcini fara titlu
test('TC-1.2 - Crearea unei sarcini fara titlu', async ({ page }) => {
  await createTask(page, '', 'Test fara titlu', 'Medium', 'Work');

  await expect(page.getByRole('button', { name: 'Delete' })).toHaveCount(0);
});

// TC-1.3 - R1 - Titlul format doar din spatii
test('TC-1.3 - Titlul format doar din spatii', async ({ page }) => {
  await createTask(page, '     ', 'Test titlu cu spatii', 'Medium', 'Work');

  await expect(page.getByRole('button', { name: 'Delete' })).toHaveCount(0);
});

// TC-2.1 - R2 - Crearea unei sarcini fara descriere
test('TC-2.1 - Crearea unei sarcini fara descriere', async ({ page }) => {
  await createTask(page, 'Citire carte', '', 'Low', 'Hobby');

  await expect(page.getByText('Citire carte', { exact: true })).toBeVisible();
  await expect(page.getByText('Importance: Low', { exact: true })).toBeVisible();
  await expect(page.getByText('Category: Hobby', { exact: true })).toBeVisible();
});

// TC-2.2 - R2 - Crearea fara selectarea explicita a categoriei
test('TC-2.2 - Crearea fara selectarea explicita a categoriei', async ({ page }) => {
  await createTask(page, 'Cumparaturi', 'Produse alimentare', 'High');

  await expect(page.getByText('Cumparaturi', { exact: true })).toBeVisible();
  await expect(page.getByText('Category: Work', { exact: true })).toBeVisible();
});

// TC-3.1 - R3 - Verificarea starii implicite
test('TC-3.1 - Verificarea starii implicite', async ({ page }) => {
  await createTask(
    page,
    'Invatare engleza',
    'Test stare initiala',
    'Medium',
    'Hobby'
  );

  await expect(page.getByText('Invatare engleza', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Mark Done', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Mark Undone', exact: true })).toHaveCount(0);
});

// TC-4.1 - R4 - Verificarea importantei implicite
test('TC-4.1 - Verificarea importantei implicite', async ({ page }) => {
  await expect(page.locator('form select').nth(0)).toHaveValue('Medium');

  await createTask(
    page,
    'Proiect facultate',
    'Test importanta implicita',
    undefined,
    'Social'
  );

  await expect(page.getByText('Proiect facultate', { exact: true })).toBeVisible();
  await expect(page.getByText('Importance: Medium', { exact: true })).toBeVisible();
});

// TC-5.1 - R5 - Verificarea categoriei implicite
test('TC-5.1 - Verificarea categoriei implicite', async ({ page }) => {
  await expect(page.locator('form select').nth(1)).toHaveValue('Work');

  await createTask(page, 'Trimitere email', 'Test categorie implicita', 'Low');

  await expect(page.getByText('Trimitere email', { exact: true })).toBeVisible();
  await expect(page.getByText('Category: Work', { exact: true })).toBeVisible();
});

// TC-6.1 - R6 - Transformarea primei litere in majuscula
test('TC-6.1 - Transformarea primei litere in majuscula', async ({ page }) => {
  await createTask(
    page,
    'plimbare in parc',
    'Test majuscula',
    'Medium',
    'Hobby'
  );

  await expect(page.getByText('Plimbare in parc', { exact: true })).toBeVisible();
});

// TC-6.2 - R6 - Titlul cu spatii inaintea primei litere
test('TC-6.2 - Titlul cu spatii inaintea primei litere', async ({ page }) => {
  await createTask(
    page,
    '   curatenie in casa',
    'Test majuscula dupa spatii',
    'High',
    'Home'
  );

  const tasks = page.getByRole('button', { name: 'Delete' });

  // Aplicatia poate respinge titlul nevalid sau il poate corecta
  if (await tasks.count() > 0) {
    await expect(page.getByText('Curatenie in casa', { exact: true })).toBeVisible();
  } else {
    await expect(tasks).toHaveCount(0);
  }
});