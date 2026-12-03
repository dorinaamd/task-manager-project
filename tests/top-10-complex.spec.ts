import { test, expect, type Locator, type Page } from '@playwright/test';

/**
 * Top 10 complex regression tests, built from the reported bug list.
 *
 * Every test describes the CORRECT behaviour, so a failing test is a
 * reproducible defect. Each test gets a fresh browser context, therefore
 * localStorage always starts empty.
 */

type Importance = 'Low' | 'Medium' | 'High';
type Category = 'Work' | 'Social' | 'Home' | 'Hobby';

interface NewTask {
  title: string;
  note?: string;
  importance?: Importance;
  category?: Category;
}

const taskByTitle = (page: Page, title: string): Locator =>
  page.locator('.task-item').filter({
    has: page.getByRole('heading', { name: title, exact: true }),
  });

const editingCard = (page: Page): Locator =>
  page.locator('.task-item').filter({
    has: page.getByPlaceholder('Title'),
  });

const filterSelect = (page: Page): Locator =>
  page.locator('.filter-sort select').nth(0);

const sortSelect = (page: Page): Locator =>
  page.locator('.filter-sort select').nth(1);

async function createTask(page: Page, task: NewTask): Promise<void> {
  const form = page.locator('form');
  const countBefore = await page.locator('.task-item').count();

  await form.getByPlaceholder('What do you need to do?').fill(task.title);
  if (task.note !== undefined) {
    await form.getByPlaceholder('Add a note (optional)').fill(task.note);
  }
  if (task.importance) {
    await form.getByRole('combobox').nth(0).selectOption(task.importance);
  }
  if (task.category) {
    await form.getByRole('combobox').nth(1).selectOption(task.category);
  }

  await form.getByRole('button', { name: 'Create Task' }).click();
  await expect(page.locator('.task-item')).toHaveCount(countBefore + 1);
}

async function openEditor(page: Page, title: string): Promise<Locator> {
  await taskByTitle(page, title).getByRole('button', { name: 'Edit' }).click();
  const card = editingCard(page);
  await expect(card).toHaveCount(1);
  return card;
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Daybreak Tasks' })).toBeVisible();
});

test('BUG 1 - a blank title cannot create a task', async ({ page }) => {
  await createTask(page, { title: 'Existing task' });

  // Empty submission.
  await page.getByRole('button', { name: 'Create Task' }).click();

  // Whitespace-only submission should also be treated as empty.
  await page.getByPlaceholder('What do you need to do?').fill('   ');
  await page.getByRole('button', { name: 'Create Task' }).click();

  await expect(page.locator('.task-item')).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Existing task', exact: true })).toBeVisible();
});

test('BUG 2 - deleting one duplicate removes only the clicked task', async ({ page }) => {
  // Same title, different importance/category: all three must stay independent.
  await createTask(page, { title: 'Call mom', importance: 'Low', category: 'Work' });
  await createTask(page, { title: 'Call mom', importance: 'High', category: 'Social' });
  await createTask(page, { title: 'Buy milk', importance: 'Medium', category: 'Home' });

  await expect(taskByTitle(page, 'Call mom')).toHaveCount(2);

  await taskByTitle(page, 'Call mom').first().getByRole('button', { name: 'Delete' }).click();

  // The other "Call mom" and the unrelated task must survive.
  await expect(page.locator('.task-item')).toHaveCount(2);
  await expect(taskByTitle(page, 'Call mom')).toHaveCount(1);
  await expect(taskByTitle(page, 'Buy milk')).toHaveCount(1);
});

test('BUG 6 - a deleted task stays deleted after a page reload', async ({ page }) => {
  await createTask(page, { title: 'Keep me' });
  await createTask(page, { title: 'Delete me' });

  await taskByTitle(page, 'Delete me').getByRole('button', { name: 'Delete' }).click();
  await expect(page.locator('.task-item')).toHaveCount(1);

  await page.reload();

  await expect(page.locator('.task-item')).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Keep me', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Delete me', exact: true })).toHaveCount(0);
});

test('BUG 3 - edit dropdowns display the values just selected', async ({ page }) => {
  await createTask(page, {
    title: 'Plan sprint',
    importance: 'Medium',
    category: 'Work',
  });

  const card = await openEditor(page, 'Plan sprint');
  const importance = card.getByRole('combobox').nth(0);
  const category = card.getByRole('combobox').nth(1);

  await importance.selectOption('High');
  await category.selectOption('Social');

  // Both controls must reflect the user's choice before saving.
  await expect
    .poll(async () => [await importance.inputValue(), await category.inputValue()])
    .toEqual(['High', 'Social']);
});

test('BUG 5 + 7 - editing only the title preserves note, importance and category', async ({ page }) => {
  await createTask(page, {
    title: 'Write report',
    note: 'Quarterly numbers',
    importance: 'High',
    category: 'Home',
  });

  const card = await openEditor(page, 'Write report');
  await card.getByPlaceholder('Title').fill('Write annual report');
  await card.getByRole('button', { name: 'Save Changes' }).click();

  const updated = taskByTitle(page, 'Write annual report');
  await expect(updated).toBeVisible();

  // Only the title changed; every other field must survive the edit.
  await expect.soft(updated.getByText('Quarterly numbers', { exact: true })).toBeVisible();
  await expect.soft(updated.getByText('Importance: High', { exact: true })).toBeVisible();
  await expect.soft(updated.getByText('Category: Home', { exact: true })).toBeVisible();
});

test('BUG 8 - priority sorting is semantic in both directions', async ({ page }) => {
  await createTask(page, { title: 'High priority', importance: 'High' });
  await createTask(page, { title: 'Low priority', importance: 'Low' });
  await createTask(page, { title: 'Medium priority', importance: 'Medium' });

  await sortSelect(page).selectOption('asc');
  await expect.soft(page.locator('.task-item h3')).toHaveText([
    'Low priority',
    'Medium priority',
    'High priority',
  ]);

  await sortSelect(page).selectOption('desc');
  await expect.soft(page.locator('.task-item h3')).toHaveText([
    'High priority',
    'Medium priority',
    'Low priority',
  ]);
});

test('BUG 4 - editing priority re-sorts immediately and survives reload', async ({ page }) => {
  await createTask(page, { title: 'Alpha', importance: 'Low' });
  await createTask(page, { title: 'Beta', importance: 'Medium' });

  await expect(page.locator('.task-item h3')).toHaveText(['Alpha', 'Beta']);

  const card = await openEditor(page, 'Alpha');
  await card.getByRole('combobox').nth(0).selectOption('High');
  await card.getByRole('button', { name: 'Save Changes' }).click();

  // Alpha is now High, so Beta (Medium) must come first in Low-to-High order.
  await expect.soft(page.locator('.task-item h3')).toHaveText(['Beta', 'Alpha']);

  await page.reload();

  await expect.soft(taskByTitle(page, 'Alpha')).toContainText('Importance: High');
  await expect.soft(page.locator('.task-item h3')).toHaveText(['Beta', 'Alpha']);
});

test('BUG 9 - an edited title is capitalized like a created title', async ({ page }) => {
  await createTask(page, { title: 'testare' });
  await expect(page.getByRole('heading', { name: 'Testare', exact: true })).toBeVisible();

  const card = await openEditor(page, 'Testare');
  await card.getByPlaceholder('Title').fill('test plan');
  await card.getByRole('button', { name: 'Save Changes' }).click();

  await expect(page.getByRole('heading', { name: 'Test plan', exact: true })).toBeVisible();
});

test('cancel edit changes nothing and does not complete the task', async ({ page }) => {
  await createTask(page, {
    title: 'Buy milk',
    note: '2 liters',
    importance: 'High',
    category: 'Home',
  });

  const card = await openEditor(page, 'Buy milk');
  await card.getByPlaceholder('Title').fill('Buy bread');
  await card.getByRole('combobox').nth(0).selectOption('Low');
  await card.getByRole('combobox').nth(1).selectOption('Social');
  await card.getByRole('button', { name: 'Cancel' }).click();

  const unchanged = taskByTitle(page, 'Buy milk');
  await expect(unchanged).toBeVisible();
  await expect(unchanged.getByText('2 liters', { exact: true })).toBeVisible();
  await expect(unchanged.getByText('Importance: High', { exact: true })).toBeVisible();
  await expect(unchanged.getByText('Category: Home', { exact: true })).toBeVisible();

  // Cancel must not toggle completion as a side effect.
  await expect(unchanged.getByRole('button', { name: 'Mark Done' })).toBeVisible();
});

test('BUG 6 - category edit moves the task between filters and persists', async ({ page }) => {
  await createTask(page, { title: 'Team meeting', category: 'Work' });
  await createTask(page, { title: 'Gym', category: 'Social' });
  await createTask(page, { title: 'Clean desk', category: 'Home' });

  await filterSelect(page).selectOption('Social');
  await expect(page.locator('.task-item')).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Gym', exact: true })).toBeVisible();

  const card = await openEditor(page, 'Gym');
  await card.getByRole('combobox').nth(1).selectOption('Home');
  await card.getByRole('button', { name: 'Save Changes' }).click();

  // The task changed category, so it must leave the Social filter.
  await expect(page.locator('.task-item')).toHaveCount(0);

  await filterSelect(page).selectOption('Home');
  const moved = taskByTitle(page, 'Gym');
  await expect(moved).toBeVisible();
  await expect(moved.getByText('Category: Home', { exact: true })).toBeVisible();

  // The category change must also survive a reload.
  await page.reload();
  await filterSelect(page).selectOption('Home');
  await expect(taskByTitle(page, 'Gym')).toBeVisible();
  await expect(taskByTitle(page, 'Gym')).toContainText('Category: Home');
});
