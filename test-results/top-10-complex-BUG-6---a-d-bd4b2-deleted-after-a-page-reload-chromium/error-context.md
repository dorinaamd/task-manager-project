# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: top-10-complex.spec.ts >> BUG 6 - a deleted task stays deleted after a page reload
- Location: tests\top-10-complex.spec.ts:98:1

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('.task-item')
Expected: 1
Received: 2
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" locator('.task-item') with timeout 5000ms
  - waiting for locator('.task-item')
    14 × locator resolved to 2 elements
       - unexpected value "2"

```

# Page snapshot

```yaml
- generic [ref=f1e3]:
  - banner [ref=f1e4]:
    - heading "Daybreak Tasks" [level=1] [ref=f1e5]
    - paragraph [ref=f1e6]: Plan your day, one task at a time
  - main [ref=f1e7]:
    - generic [ref=f1e9]:
      - textbox "What do you need to do?" [ref=f1e10]
      - textbox "Add a note (optional)" [ref=f1e11]
      - generic [ref=f1e12]:
        - generic [ref=f1e13]: Importance
        - generic [ref=f1e14]: Category
      - generic [ref=f1e15]:
        - combobox [ref=f1e16]:
          - option "Low"
          - option "Medium" [selected]
          - option "High"
        - combobox [ref=f1e17]:
          - option "Work" [selected]
          - option "Social"
          - option "Home"
          - option "Hobby"
      - button "Create Task" [ref=f1e19]
    - generic [ref=f1e20]:
      - combobox [ref=f1e21]:
        - option "All categories" [selected]
        - option "Work"
        - option "Social"
        - option "Home"
        - option "Hobby"
      - combobox [ref=f1e22]:
        - 'option "Priority: Low to High" [selected]'
        - 'option "Priority: High to Low"'
    - generic [ref=f1e23]:
      - generic [ref=f1e25]:
        - heading "Keep me" [level=3] [ref=f1e26]
        - paragraph
        - paragraph [ref=f1e27]: "Importance: Medium"
        - paragraph [ref=f1e28]: "Category: Work"
        - generic [ref=f1e29]:
          - button "Mark Done" [ref=f1e30] [cursor=pointer]
          - button "Delete" [ref=f1e31] [cursor=pointer]
          - button "Edit" [ref=f1e32]
      - generic [ref=f1e34]:
        - heading "Delete me" [level=3] [ref=f1e35]
        - paragraph
        - paragraph [ref=f1e36]: "Importance: Medium"
        - paragraph [ref=f1e37]: "Category: Work"
        - generic [ref=f1e38]:
          - button "Mark Done" [ref=f1e39] [cursor=pointer]
          - button "Delete" [ref=f1e40] [cursor=pointer]
          - button "Edit" [ref=f1e41]
```

# Test source

```ts
  7   |  * reproducible defect. Each test gets a fresh browser context, therefore
  8   |  * localStorage always starts empty.
  9   |  */
  10  | 
  11  | type Importance = 'Low' | 'Medium' | 'High';
  12  | type Category = 'Work' | 'Social' | 'Home' | 'Hobby';
  13  | 
  14  | interface NewTask {
  15  |   title: string;
  16  |   note?: string;
  17  |   importance?: Importance;
  18  |   category?: Category;
  19  | }
  20  | 
  21  | const taskByTitle = (page: Page, title: string): Locator =>
  22  |   page.locator('.task-item').filter({
  23  |     has: page.getByRole('heading', { name: title, exact: true }),
  24  |   });
  25  | 
  26  | const editingCard = (page: Page): Locator =>
  27  |   page.locator('.task-item').filter({
  28  |     has: page.getByPlaceholder('Title'),
  29  |   });
  30  | 
  31  | const filterSelect = (page: Page): Locator =>
  32  |   page.locator('.filter-sort select').nth(0);
  33  | 
  34  | const sortSelect = (page: Page): Locator =>
  35  |   page.locator('.filter-sort select').nth(1);
  36  | 
  37  | async function createTask(page: Page, task: NewTask): Promise<void> {
  38  |   const form = page.locator('form');
  39  |   const countBefore = await page.locator('.task-item').count();
  40  | 
  41  |   await form.getByPlaceholder('What do you need to do?').fill(task.title);
  42  |   if (task.note !== undefined) {
  43  |     await form.getByPlaceholder('Add a note (optional)').fill(task.note);
  44  |   }
  45  |   if (task.importance) {
  46  |     await form.getByRole('combobox').nth(0).selectOption(task.importance);
  47  |   }
  48  |   if (task.category) {
  49  |     await form.getByRole('combobox').nth(1).selectOption(task.category);
  50  |   }
  51  | 
  52  |   await form.getByRole('button', { name: 'Create Task' }).click();
  53  |   await expect(page.locator('.task-item')).toHaveCount(countBefore + 1);
  54  | }
  55  | 
  56  | async function openEditor(page: Page, title: string): Promise<Locator> {
  57  |   await taskByTitle(page, title).getByRole('button', { name: 'Edit' }).click();
  58  |   const card = editingCard(page);
  59  |   await expect(card).toHaveCount(1);
  60  |   return card;
  61  | }
  62  | 
  63  | test.beforeEach(async ({ page }) => {
  64  |   await page.goto('/');
  65  |   await expect(page.getByRole('heading', { name: 'Daybreak Tasks' })).toBeVisible();
  66  | });
  67  | 
  68  | test('BUG 1 - a blank title cannot create a task', async ({ page }) => {
  69  |   await createTask(page, { title: 'Existing task' });
  70  | 
  71  |   // Empty submission.
  72  |   await page.getByRole('button', { name: 'Create Task' }).click();
  73  | 
  74  |   // Whitespace-only submission should also be treated as empty.
  75  |   await page.getByPlaceholder('What do you need to do?').fill('   ');
  76  |   await page.getByRole('button', { name: 'Create Task' }).click();
  77  | 
  78  |   await expect(page.locator('.task-item')).toHaveCount(1);
  79  |   await expect(page.getByRole('heading', { name: 'Existing task', exact: true })).toBeVisible();
  80  | });
  81  | 
  82  | test('BUG 2 - deleting one duplicate removes only the clicked task', async ({ page }) => {
  83  |   // Same title, different importance/category: all three must stay independent.
  84  |   await createTask(page, { title: 'Call mom', importance: 'Low', category: 'Work' });
  85  |   await createTask(page, { title: 'Call mom', importance: 'High', category: 'Social' });
  86  |   await createTask(page, { title: 'Buy milk', importance: 'Medium', category: 'Home' });
  87  | 
  88  |   await expect(taskByTitle(page, 'Call mom')).toHaveCount(2);
  89  | 
  90  |   await taskByTitle(page, 'Call mom').first().getByRole('button', { name: 'Delete' }).click();
  91  | 
  92  |   // The other "Call mom" and the unrelated task must survive.
  93  |   await expect(page.locator('.task-item')).toHaveCount(2);
  94  |   await expect(taskByTitle(page, 'Call mom')).toHaveCount(1);
  95  |   await expect(taskByTitle(page, 'Buy milk')).toHaveCount(1);
  96  | });
  97  | 
  98  | test('BUG 6 - a deleted task stays deleted after a page reload', async ({ page }) => {
  99  |   await createTask(page, { title: 'Keep me' });
  100 |   await createTask(page, { title: 'Delete me' });
  101 | 
  102 |   await taskByTitle(page, 'Delete me').getByRole('button', { name: 'Delete' }).click();
  103 |   await expect(page.locator('.task-item')).toHaveCount(1);
  104 | 
  105 |   await page.reload();
  106 | 
> 107 |   await expect(page.locator('.task-item')).toHaveCount(1);
      |                                            ^ Error: expect(locator).toHaveCount(expected) failed
  108 |   await expect(page.getByRole('heading', { name: 'Keep me', exact: true })).toBeVisible();
  109 |   await expect(page.getByRole('heading', { name: 'Delete me', exact: true })).toHaveCount(0);
  110 | });
  111 | 
  112 | test('BUG 3 - edit dropdowns display the values just selected', async ({ page }) => {
  113 |   await createTask(page, {
  114 |     title: 'Plan sprint',
  115 |     importance: 'Medium',
  116 |     category: 'Work',
  117 |   });
  118 | 
  119 |   const card = await openEditor(page, 'Plan sprint');
  120 |   const importance = card.getByRole('combobox').nth(0);
  121 |   const category = card.getByRole('combobox').nth(1);
  122 | 
  123 |   await importance.selectOption('High');
  124 |   await category.selectOption('Social');
  125 | 
  126 |   // Both controls must reflect the user's choice before saving.
  127 |   await expect
  128 |     .poll(async () => [await importance.inputValue(), await category.inputValue()])
  129 |     .toEqual(['High', 'Social']);
  130 | });
  131 | 
  132 | test('BUG 5 + 7 - editing only the title preserves note, importance and category', async ({ page }) => {
  133 |   await createTask(page, {
  134 |     title: 'Write report',
  135 |     note: 'Quarterly numbers',
  136 |     importance: 'High',
  137 |     category: 'Home',
  138 |   });
  139 | 
  140 |   const card = await openEditor(page, 'Write report');
  141 |   await card.getByPlaceholder('Title').fill('Write annual report');
  142 |   await card.getByRole('button', { name: 'Save Changes' }).click();
  143 | 
  144 |   const updated = taskByTitle(page, 'Write annual report');
  145 |   await expect(updated).toBeVisible();
  146 | 
  147 |   // Only the title changed; every other field must survive the edit.
  148 |   await expect.soft(updated.getByText('Quarterly numbers', { exact: true })).toBeVisible();
  149 |   await expect.soft(updated.getByText('Importance: High', { exact: true })).toBeVisible();
  150 |   await expect.soft(updated.getByText('Category: Home', { exact: true })).toBeVisible();
  151 | });
  152 | 
  153 | test('BUG 8 - priority sorting is semantic in both directions', async ({ page }) => {
  154 |   await createTask(page, { title: 'High priority', importance: 'High' });
  155 |   await createTask(page, { title: 'Low priority', importance: 'Low' });
  156 |   await createTask(page, { title: 'Medium priority', importance: 'Medium' });
  157 | 
  158 |   await sortSelect(page).selectOption('asc');
  159 |   await expect.soft(page.locator('.task-item h3')).toHaveText([
  160 |     'Low priority',
  161 |     'Medium priority',
  162 |     'High priority',
  163 |   ]);
  164 | 
  165 |   await sortSelect(page).selectOption('desc');
  166 |   await expect.soft(page.locator('.task-item h3')).toHaveText([
  167 |     'High priority',
  168 |     'Medium priority',
  169 |     'Low priority',
  170 |   ]);
  171 | });
  172 | 
  173 | test('BUG 4 - editing priority re-sorts immediately and survives reload', async ({ page }) => {
  174 |   await createTask(page, { title: 'Alpha', importance: 'Low' });
  175 |   await createTask(page, { title: 'Beta', importance: 'Medium' });
  176 | 
  177 |   await expect(page.locator('.task-item h3')).toHaveText(['Alpha', 'Beta']);
  178 | 
  179 |   const card = await openEditor(page, 'Alpha');
  180 |   await card.getByRole('combobox').nth(0).selectOption('High');
  181 |   await card.getByRole('button', { name: 'Save Changes' }).click();
  182 | 
  183 |   // Alpha is now High, so Beta (Medium) must come first in Low-to-High order.
  184 |   await expect.soft(page.locator('.task-item h3')).toHaveText(['Beta', 'Alpha']);
  185 | 
  186 |   await page.reload();
  187 | 
  188 |   await expect.soft(taskByTitle(page, 'Alpha')).toContainText('Importance: High');
  189 |   await expect.soft(page.locator('.task-item h3')).toHaveText(['Beta', 'Alpha']);
  190 | });
  191 | 
  192 | test('BUG 9 - an edited title is capitalized like a created title', async ({ page }) => {
  193 |   await createTask(page, { title: 'testare' });
  194 |   await expect(page.getByRole('heading', { name: 'Testare', exact: true })).toBeVisible();
  195 | 
  196 |   const card = await openEditor(page, 'Testare');
  197 |   await card.getByPlaceholder('Title').fill('test plan');
  198 |   await card.getByRole('button', { name: 'Save Changes' }).click();
  199 | 
  200 |   await expect(page.getByRole('heading', { name: 'Test plan', exact: true })).toBeVisible();
  201 | });
  202 | 
  203 | test('cancel edit changes nothing and does not complete the task', async ({ page }) => {
  204 |   await createTask(page, {
  205 |     title: 'Buy milk',
  206 |     note: '2 liters',
  207 |     importance: 'High',
```