import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
    await page.goto('/');
});

// Test 1 - Verificarea încărcării aplicației și afișării titlului
test('the app loads and shows its heading', async ({ page }) => {
    await expect(
        page.getByRole('heading', { name: 'Daybreak Tasks' })
    ).toBeVisible();
});

// Test 2 - Crearea unui task valid
test('the user can create a task', async ({ page }) => {
    await page.getByPlaceholder('What do you need to do?')
        .fill('Homework');

    await page.getByRole('button', { name: 'Create Task' })
        .click();

    await expect(
        page.getByRole('heading', { name: 'Homework', exact: true })
    ).toBeVisible();
});

// Test 3 - Transformarea primei litere a titlului în majusculă
test('a task title begins with a capital letter', async ({ page }) => {
    await page.getByPlaceholder('What do you need to do?')
        .fill('read a book');

    await page.getByRole('button', { name: 'Create Task' }).click();

    await expect(
        page.getByRole('heading', { name: 'Read a book', exact: true })
    ).toBeVisible();
});

// Test 4 - Prevenirea creării unui task fără titlu
test('creating a task without a title is prevented', async ({ page }) => {
    await page.getByPlaceholder('Add a note (optional)')
        .fill('Prepare for the exam');

    await page.getByRole('button', { name: 'Create Task' }).click();

    await expect(page.locator('.task-item')).toHaveCount(0);
});

// Test 5 - Verificarea stării implicite a unui task nou
test('a newly created task is initially incomplete', async ({ page }) => {
    await page.getByPlaceholder('What do you need to do?')
        .fill('Study mathematics');

    await page.getByRole('button', { name: 'Create Task' }).click();

    const task = page.locator('.task-item')
        .filter({ hasText: 'Study mathematics' });

    await expect(
        task.getByRole('button', { name: 'Mark Done', exact: true })
    ).toBeVisible();
});

// Test 6 - Ștergerea individuală a taskurilor cu titluri identice
test('deleting a task does not remove another task with the same title', async ({ page }) => {
    const title = page.getByPlaceholder('What do you need to do?');
    const create = page.getByRole('button', { name: 'Create Task' });

    await title.fill('Complete homework');
    await create.click();

    await title.fill('Complete homework');
    await create.click();

    const tasks = page.locator('.task-item');

    await expect(tasks).toHaveCount(2);

    await tasks.first()
        .getByRole('button', { name: 'Delete' }).click();

    await expect(tasks).toHaveCount(1);
});

// Test 7 - Păstrarea stării inițiale a taskului după anularea editării
test('cancelling an edit preserves the original task', async ({ page }) => {
    await page.getByPlaceholder('What do you need to do?')
        .fill('Prepare presentation');

    await page.getByRole('button', { name: 'Create Task' }).click();

    const task = page.locator('.task-item').first();

    await task.getByRole('button', { name: 'Edit' }).click();
    await task.getByRole('button', { name: 'Cancel' }).click();

    await expect(
        task.getByRole('heading', { name: 'Prepare presentation' })
    ).toBeVisible();

    await expect(
        task.getByRole('button', { name: 'Mark Done', exact: true })
    ).toBeVisible();
});

// Test 8 - Marcarea unui task drept finalizat
test('a task can be marked as completed', async ({ page }) => {
    await page.getByPlaceholder('What do you need to do?')
        .fill('Finish laboratory');

    await page.getByRole('button', { name: 'Create Task' }).click();

    const task = page.locator('.task-item').first();

    await task.getByRole('button', { name: 'Mark Done', exact: true })
        .click();

    await expect(
        task.getByRole('button', { name: 'Mark Done', exact: true })
    ).toHaveCount(0);
});

// Test 9 - Persistența taskului creat după reîncărcarea paginii
test('a created task remains available after reloading the page', async ({ page }) => {
    await page.getByPlaceholder('What do you need to do?')
        .fill('Learn Playwright');

    await page.getByRole('button', { name: 'Create Task' }).click();

    await page.reload();

    await expect(
        page.getByRole('heading', { name: 'Learn Playwright', exact: true })
    ).toBeVisible();
});

// Test 10 - Persistența ștergerii unui task după reîncărcarea paginii
test('a deleted task does not reappear after page reload', async ({ page }) => {
    await page.getByPlaceholder('What do you need to do?')
        .fill('Review lecture notes');

    await page.getByRole('button', { name: 'Create Task' }).click();

    await page.getByRole('button', { name: 'Delete', exact: true })
        .click();

    const task = page.getByRole('heading', {
        name: 'Review lecture notes',
        exact: true
    });

    await expect(task).toHaveCount(0);

    await page.reload();

    await expect(task).toHaveCount(0);
});