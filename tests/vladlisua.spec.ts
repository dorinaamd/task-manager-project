import { test, expect } from '@playwright/test';
test.use({
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    video: 'retain-on-failure',
})
test.beforeEach (async ({ page }) => {
    await page.goto('/');
});
test ('the app loads and shows its heading' , async ({ page }) => { 
    await expect(page.getByRole('heading', { name: 'Daybreak Tasks' })).toBeVisible();
});
test ('a new task appears in the list', async ({ page }) => {
    await page.getByPlaceholder ('what do you need to do?').fill('Buy milk');
    await page.getByRole('button', { name: 'create task' }).click();
    await expect(page.getByRole('heading', { name : 'Buy milk' })).toBeVisible();
}); 
test(' a task created with High and Home shows both on its card ', async ({ page }) => {
    await page.locator('form select').first().selectOption('High');
    await page.locator('form select').nth(1).selectOption('Home');
    await page.getByPlaceholder('What do you need to do?').fill('Water plants');
    await page.getByRole('button', { name : 'Create task' }).click();
    const card = page.locator('.task-item').filter({ hasText: 'water plants' }); 
    await expect(card).toContainText('Importance: High'); 
    await expect(card).toContainText('Category: Home');
});
test ('clicking Mark Done changes the button to task Undone', async ({ page }) => {
    await page.getByPlaceholder('What do you need to do?').fill('Pay bills');
    await page.getByRole('button', { name: 'Create task' }).click();
    const card = page.locator('.task-item').filter({ hasText: 'Pay bills'});
    await card.getByRole('button', { name: 'Mark Done' }).click();
    await expect(card.getByRole('button', { name: 'Mark Undone' })).toBeVisible();
});
test('deleting one of two same-tile task leave the other', async ({ page }) => {
    for (let i = 0; i < 2; i++) {
        await page.getByPlaceholder('What do you need to do?').fill('Call mom');
        await page.getByRole('button', { name: 'Create task' }).click();
    }
    await expect(page.locator('.task-item')).toHaveCount(2);
    await page.locator('.task-item').first().getByRole('button', { name: 'Delete' }).click();
    await expect(page.locator('.task-item')).toHaveCount(1);
});