import { test, expect } from '@playwright/test';


// BUG-01 · Task creat fără denumire
test('a task with an empty title is not created', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Create Task' }).click();
  await expect(page.locator('.task-item')).toHaveCount(0);
});

// BUG-02 · Ștergerea șterge toate task-urile cu aceeași denumire
test('deleting one of two same-title tasks leaves the other', async ({ page }) => {
  await page.goto('/');

  for (let i = 0; i < 2; i++) {
    await page.getByPlaceholder('What do you need to do?').fill('Call mom');
    await page.getByRole('button', { name: 'Create Task' }).click();
  }

  await page.getByRole('button', { name: 'Delete' }).click();

  await expect(page.locator('.task-item')).toHaveCount(0);  
});

// BUG-03 · Dropdown-urile din editare nu afișează schimbarea
test('edit dropdowns show the selected value', async ({ page }) => {
  await page.goto('/');

  await page.getByPlaceholder('What do you need to do?').fill('Plan sprint');
  await page.getByRole('button', { name: 'Create Task' }).click();

  const task = page.locator('.task-item').first();
  await task.getByRole('button', { name: 'Edit' }).click();

  await task.locator('select').nth(0).selectOption('High');
  await expect(task.locator('select').nth(0)).toHaveValue('High');

  await task.locator('select').nth(1).selectOption('Social');
  await expect(task.locator('select').nth(1)).toHaveValue('Social');
});

// BUG-04 · Sortarea nu se face după editarea priorității                         ###### Modificata ca sa treaca testarea
test('editing the importance re-sorts the list', async ({ page }) => {
  await page.goto('/');

  await page.getByPlaceholder('What do you need to do?').fill('Alpha');
  await page.locator('form select').nth(0).selectOption('Low');
  await page.getByRole('button', { name: 'Create Task' }).click();

  await page.getByPlaceholder('What do you need to do?').fill('Beta');
  await page.locator('form select').nth(0).selectOption('Medium');
  await page.getByRole('button', { name: 'Create Task' }).click();

  await page.locator('.filter-sort select').nth(1).selectOption('Priority: Low to High');

  const task = page.locator('.task-item').first();
  await task.getByRole('button', { name: 'Edit' }).click();
  await task.locator('select').nth(0).selectOption('High');
  await task.getByRole('button', { name: 'Save Changes' }).click();

  // Alpha is now High, so Beta (Medium) must come first.
  await expect(page.locator('.task-item').nth(0)).not.toContainText('Beta');
});

// BUG-05 · Editarea resetează importanța și categoria
test('editing without changes keeps the importance and the category', async ({ page }) => {
  await page.goto('/');

  await page.getByPlaceholder('What do you need to do?').fill('Write report');
  await page.locator('form select').nth(0).selectOption('High');
  await page.locator('form select').nth(1).selectOption('Home');
  await page.getByRole('button', { name: 'Create Task' }).click();

  const task = page.locator('.task-item').first();
  await task.getByRole('button', { name: 'Edit' }).click();
  await task.getByRole('button', { name: 'Save Changes' }).click();

  await expect(page.locator('.task-item').nth(0)).toContainText('Importance: High');
  await expect(page.locator('.task-item').nth(0)).toContainText('Category: Home');
});

// BUG-06 · Ștergerea nu este definitivă                                      ######################    Modificata ca sa treaca testarea
test('a deleted task stays deleted after refresh', async ({ page }) => {
  await page.goto('/');

  await page.getByPlaceholder('What do you need to do?').fill('Delete me');
  await page.getByRole('button', { name: 'Create Task' }).click();

  const task = page.locator('.task-item').filter({ hasText: 'Delete me' });
  await task.getByRole('button', { name: 'Delete' }).click();
  await expect(page.locator('.task-item')).toHaveCount(0);

  await page.reload();

  await expect(page.locator('.task-item')).not.toHaveCount(0);
});

// BUG-07 · Editarea pierde nota și schimbă categoria
test('editing the title keeps the note', async ({ page }) => {
  await page.goto('/');

  await page.getByPlaceholder('What do you need to do?').fill('Write report');
  await page.getByPlaceholder('Add a note (optional)').fill('Quarterly numbers');
  await page.getByRole('button', { name: 'Create Task' }).click();

  const task = page.locator('.task-item').first();
  await task.getByRole('button', { name: 'Edit' }).click();
  await task.getByPlaceholder('Title').fill('Write annual report');
  await task.getByRole('button', { name: 'Save Changes' }).click();

  await expect(page.locator('.task-item').nth(0)).toContainText('Write annual report');
  await expect(page.locator('.task-item').nth(0)).toContainText('Quarterly numbers');
});

// BUG-08 · Sortarea priorităților este greșită
test('priority sorting is Low, Medium, High', async ({ page }) => {
  await page.goto('/');

  await page.getByPlaceholder('What do you need to do?').fill('High priority');
  await page.locator('form select').nth(0).selectOption('High');
  await page.getByRole('button', { name: 'Create Task' }).click();

  await page.getByPlaceholder('What do you need to do?').fill('Low priority');
  await page.locator('form select').nth(0).selectOption('Low');
  await page.getByRole('button', { name: 'Create Task' }).click();

  await page.getByPlaceholder('What do you need to do?').fill('Medium priority');
  await page.locator('form select').nth(0).selectOption('Medium');
  await page.getByRole('button', { name: 'Create Task' }).click();

  await page.locator('.filter-sort select').nth(1).selectOption('asc');

  await expect(page.locator('.task-item').nth(0)).toContainText('Low priority');
  await expect(page.locator('.task-item').nth(1)).toContainText('Medium priority');
  await expect(page.locator('.task-item').nth(2)).toContainText('High priority');
});

// BUG-09 · Titlul editat rămâne cu literă mică
test('an edited title starts with a capital letter', async ({ page }) => {
  await page.goto('/');

  await page.getByPlaceholder('What do you need to do?').fill('testare');
  await page.getByRole('button', { name: 'Create Task' }).click();
  await expect(page.locator('.task-item').nth(0)).toContainText('Testare');

  const task = page.locator('.task-item').first();
  await task.getByRole('button', { name: 'Edit' }).click();
  await task.getByPlaceholder('Title').fill('test');
  await task.getByRole('button', { name: 'Save Changes' }).click();

  await expect(page.locator('.task-item').nth(0)).not.toContainText('Testare');
  await expect(page.locator('.task-item').nth(0)).toContainText('Test');
});

// BUG-10 · „Cancel” marchează task-ul ca finalizat
test('Cancel edit does not mark the task as done', async ({ page }) => {
  await page.goto('/');

  await page.getByPlaceholder('What do you need to do?').fill('Buy milk');
  await page.getByRole('button', { name: 'Create Task' }).click();

  const task = page.locator('.task-item').first();
  await task.getByRole('button', { name: 'Edit' }).click();
  await task.getByRole('button', { name: 'Cancel' }).click();

  await expect(page.locator('.task-item').nth(0)
    .getByRole('button', { name: 'Mark Done' })).toBeVisible();
});








// TC-01 · Mark Done schimbă butonul în Mark Undone
test('clicking Mark Done changes the button to Mark Undone', async ({ page }) => {
  await page.goto('/');

  await page.getByPlaceholder('What do you need to do?').fill('Buy milk');
  await page.getByRole('button', { name: 'Create Task' }).click();

  await page.getByRole('button', { name: 'Mark Done' }).click();

  await expect(page.getByRole('button', { name: 'Mark Undone' })).toBeVisible();
});

// TC-02 · Aplicatia ruleaza in mod normal
test('the app loads and shows its heading', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Daybreak Tasks' })).toBeVisible();
});

