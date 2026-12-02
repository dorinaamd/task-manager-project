import { test, expect, Page } from '@playwright/test';

// Lab 10 - Damian Cristian (TI-241)
// First Playwright tests for Daybreak Tasks, mapped to the README
// features (F1-F6) and product requirements (R1-R6).
// Tests that expose real bugs are left failing on purpose.

type Importance = 'Low' | 'Medium' | 'High';
type Category = 'Work' | 'Social' | 'Home' | 'Hobby';

const titleInput = (page: Page) => page.getByPlaceholder('What do you need to do?');
const importanceSelect = (page: Page) => page.locator('form select').nth(0);
const categorySelect = (page: Page) => page.locator('form select').nth(1);
const createButton = (page: Page) => page.getByRole('button', { name: 'Create Task' });
const cards = (page: Page) => page.locator('.task-item');
const cardTitles = (page: Page) => page.locator('.task-item h3');

async function addTask(
  page: Page,
  title: string,
  options: { importance?: Importance; category?: Category } = {},
) {
  await titleInput(page).fill(title);
  if (options.importance) await importanceSelect(page).selectOption(options.importance);
  if (options.category) await categorySelect(page).selectOption(options.category);
  await createButton(page).click();
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('app opens with the Daybreak Tasks header and an empty list', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 1, name: 'Daybreak Tasks' })).toBeVisible();
  await expect(createButton(page)).toBeVisible();
  await expect(cards(page)).toHaveCount(0);
});

test('F1: a created task shows its title, importance and category', async ({ page }) => {
  await addTask(page, 'Prepare lab report', { importance: 'High', category: 'Hobby' });

  const card = cards(page);
  await expect(card).toHaveCount(1);
  await expect(card.getByRole('heading', { name: 'Prepare lab report' })).toBeVisible();
  await expect(card).toContainText('Importance: High');
  await expect(card).toContainText('Category: Hobby');
  // the form is cleared after the task is created
  await expect(titleInput(page)).toHaveValue('');
});

test('R3/R4/R5: a task created with untouched fields is Medium, Work and not completed', async ({ page }) => {
  await expect(importanceSelect(page)).toHaveValue('Medium');
  await expect(categorySelect(page)).toHaveValue('Work');

  await addTask(page, 'Check emails');

  const card = cards(page);
  await expect(card).toContainText('Importance: Medium');
  await expect(card).toContainText('Category: Work');
  // not completed: the toggle still offers "Mark Done"
  await expect(card.getByRole('button', { name: 'Mark Done' })).toBeVisible();
});

test('R1: an empty title must not create a task', async ({ page }) => {
  await titleInput(page).fill('');
  await createButton(page).click();

  await expect(cards(page)).toHaveCount(0);
});

test('R6: the first letter of the title is capitalized', async ({ page }) => {
  await addTask(page, 'water the plants');

  await expect(cardTitles(page)).toHaveText(['Water the plants']);
});

test('F4: Mark Done / Mark Undone toggles the task state', async ({ page }) => {
  await addTask(page, 'Pay the internet bill');
  const card = cards(page);

  await card.getByRole('button', { name: 'Mark Done' }).click();
  await expect(card.getByRole('button', { name: 'Mark Undone' })).toBeVisible();

  await card.getByRole('button', { name: 'Mark Undone' }).click();
  await expect(card.getByRole('button', { name: 'Mark Done' })).toBeVisible();
});

test('F5: filtering by category shows only matching tasks', async ({ page }) => {
  await addTask(page, 'Team meeting', { category: 'Work' });
  await addTask(page, 'Birthday party', { category: 'Social' });
  await addTask(page, 'Fix the shelf', { category: 'Home' });

  const filter = page.locator('.filter-sort select').nth(0);
  await filter.selectOption('Social');
  await expect(cardTitles(page)).toHaveText(['Birthday party']);

  await filter.selectOption('All');
  await expect(cards(page)).toHaveCount(3);
});

test('F6: "Priority: Low to High" orders tasks Low, Medium, High', async ({ page }) => {
  await addTask(page, 'Medium task', { importance: 'Medium' });
  await addTask(page, 'High task', { importance: 'High' });
  await addTask(page, 'Low task', { importance: 'Low' });

  const sort = page.locator('.filter-sort select').nth(1);
  await sort.selectOption('asc');

  await expect(cardTitles(page)).toHaveText(['Low task', 'Medium task', 'High task']);
});

test('F1: created tasks are still listed after a page reload', async ({ page }) => {
  await addTask(page, 'Buy groceries');
  await addTask(page, 'Call the dentist', { category: 'Social' });

  await page.reload();

  await expect(cardTitles(page)).toHaveText(['Buy groceries', 'Call the dentist']);
});

test('F2: deleting one of two tasks with the same title keeps the other', async ({ page }) => {
  await addTask(page, 'Go jogging', { category: 'Hobby' });
  await addTask(page, 'Go jogging', { category: 'Work' });
  await expect(cards(page)).toHaveCount(2);

  await cards(page).first().getByRole('button', { name: 'Delete' }).click();

  await expect(cards(page)).toHaveCount(1);
});
