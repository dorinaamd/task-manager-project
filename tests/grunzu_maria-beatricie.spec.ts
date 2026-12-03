import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
    await page.goto('/');
});

// R2: Description is optional, but when it is filled in it is shown on the card.
test('nota scrisă în formular apare pe cardul sarcinii', async ({ page }) => {
    await page.getByPlaceholder('What do you need to do?').fill('Prepare for the exam');
    await page.getByPlaceholder('Add a note (optional)').fill('Chapters 4 and 5');
    await page.getByRole('button', { name: 'Create Task' }).click();

    const task = page.locator('.task-item').filter({ hasText: 'Prepare for the exam' });
    await expect(task).toContainText('Chapters 4 and 5');
});

// Add a task: after Create Task the form is empty, ready for the next task.
test('câmpurile de titlu și notă sunt goale după crearea unei sarcini', async ({ page }) => {
    await page.getByPlaceholder('What do you need to do?').fill('Water the plants');
    await page.getByPlaceholder('Add a note (optional)').fill('Only the ones in the kitchen');
    await page.getByRole('button', { name: 'Create Task' }).click();

    await expect(page.getByPlaceholder('What do you need to do?')).toBeEmpty();
    await expect(page.getByPlaceholder('Add a note (optional)')).toBeEmpty();
});

// F4: a completed task can be marked as not completed again.
test('Mark Undone readuce o sarcină finalizată la starea nefinalizată', async ({ page }) => {
    await page.getByPlaceholder('What do you need to do?').fill('Send the homework');
    await page.getByRole('button', { name: 'Create Task' }).click();

    const task = page.locator('.task-item').filter({ hasText: 'Send the homework' });
    await task.getByRole('button', { name: 'Mark Done' }).click();
    await task.getByRole('button', { name: 'Mark Undone' }).click();

    await expect(task.getByRole('button', { name: 'Mark Done' })).toBeVisible();
});

// F3: editing the title shows the new title instead of the old one.
test('titlul editat îl înlocuiește pe cel vechi în listă', async ({ page }) => {
    await page.getByPlaceholder('What do you need to do?').fill('Read a book');
    await page.getByRole('button', { name: 'Create Task' }).click();

    await page.locator('.task-item').first().getByRole('button', { name: 'Edit' }).click();
    await page.getByPlaceholder('Title').fill('Read two books');
    await page.getByRole('button', { name: 'Save Changes' }).click();

    await expect(page.getByRole('heading', { name: 'Read two books' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Read a book' })).toBeHidden();
});

// Lab 9, BUG-01: editing only the title must not change the importance.
test('editarea doar a titlului păstrează importanța High', async ({ page }) => {
    await page.getByPlaceholder('What do you need to do?').fill('Prepare QA report');
    await page.locator('form select').first().selectOption('High');
    await page.getByRole('button', { name: 'Create Task' }).click();

    const task = page.locator('.task-item').first();
    await expect(task).toContainText('Importance: High');

    await task.getByRole('button', { name: 'Edit' }).click();
    await page.getByPlaceholder('Title').fill('Prepare QA report v2');
    await page.getByRole('button', { name: 'Save Changes' }).click();

    await expect(task).toContainText('Importance: High');
});

// F1: every created task is added to the list, none of them replaces another.
test('trei sarcini create apar toate în listă', async ({ page }) => {
    for (const title of ['Buy bread', 'Call the bank', 'Clean the room']) {
        await page.getByPlaceholder('What do you need to do?').fill(title);
        await page.getByRole('button', { name: 'Create Task' }).click();
    }

    await expect(page.locator('.task-item')).toHaveCount(3);
});

// F5: choosing "All categories" again after a filter brings back every task.
test('revenirea la All categories afișează din nou sarcinile ascunse', async ({ page }) => {
    await page.getByPlaceholder('What do you need to do?').fill('Finish the report');
    await page.getByRole('button', { name: 'Create Task' }).click();
    await page.getByPlaceholder('What do you need to do?').fill('Play the piano');
    await page.locator('form select').nth(1).selectOption('Hobby');
    await page.getByRole('button', { name: 'Create Task' }).click();

    const filter = page.locator('.filter-sort select').first();
    await filter.selectOption('Hobby');
    await expect(page.locator('.task-item')).toHaveCount(1);

    await filter.selectOption('All');
    await expect(page.locator('.task-item')).toHaveCount(2);
});

// F3: Cancel closes the edit form without saving the title that was typed.
test('Cancel nu salvează titlul nou scris în formularul de editare', async ({ page }) => {
    await page.getByPlaceholder('What do you need to do?').fill('Book the hotel');
    await page.getByRole('button', { name: 'Create Task' }).click();

    await page.locator('.task-item').first().getByRole('button', { name: 'Edit' }).click();
    await page.getByPlaceholder('Title').fill('Book the hotel and the flight');
    await page.getByRole('button', { name: 'Cancel' }).click();

    await expect(page.getByRole('heading', { name: 'Book the hotel', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Book the hotel and the flight' })).toBeHidden();
});

// Lab 9, BUG-04: a finished task must stay finished after its title is edited.
test('o sarcină finalizată rămâne finalizată după editarea titlului', async ({ page }) => {
    await page.getByPlaceholder('What do you need to do?').fill('Pay the rent');
    await page.getByRole('button', { name: 'Create Task' }).click();

    const task = page.locator('.task-item').first();
    await task.getByRole('button', { name: 'Mark Done' }).click();

    await task.getByRole('button', { name: 'Edit' }).click();
    await page.getByPlaceholder('Title').fill('Pay the rent for December');
    await page.getByRole('button', { name: 'Save Changes' }).click();

    await expect(task.getByRole('button', { name: 'Mark Undone' })).toBeVisible();
});

// R6 and Lab 9, BUG-06: the title starts with a capital letter after an edit too.
test('un titlu editat cu literă mică se salvează cu literă mare', async ({ page }) => {
    await page.getByPlaceholder('What do you need to do?').fill('Buy a birthday gift');
    await page.getByRole('button', { name: 'Create Task' }).click();

    await page.locator('.task-item').first().getByRole('button', { name: 'Edit' }).click();
    await page.getByPlaceholder('Title').fill('buy a birthday gift for mom');
    await page.getByRole('button', { name: 'Save Changes' }).click();

    await expect(page.getByRole('heading', { name: 'Buy a birthday gift for mom', exact: true })).toBeVisible();
});
