# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: top-10-complex.spec.ts >> BUG 8 - priority sorting is semantic in both directions
- Location: tests\top-10-complex.spec.ts:153:1

# Error details

```
Error: expect(locator).toHaveText(expected) failed

Locator: locator('.task-item h3')
Timeout: 5000ms
- Expected  - 1
+ Received  + 1

  Array [
+   "High priority",
    "Low priority",
    "Medium priority",
-   "High priority",
  ]

Call log:
  - Expect "soft toHaveText" locator('.task-item h3') with timeout 5000ms
  - waiting for locator('.task-item h3')
    14 × locator resolved to 3 elements

```

```
Error: expect(locator).toHaveText(expected) failed

Locator: locator('.task-item h3')
Timeout: 5000ms
- Expected  - 1
+ Received  + 1

  Array [
-   "High priority",
    "Medium priority",
    "Low priority",
+   "High priority",
  ]

Call log:
  - Expect "soft toHaveText" locator('.task-item h3') with timeout 5000ms
  - waiting for locator('.task-item h3')
    14 × locator resolved to 3 elements

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - banner [ref=e4]:
    - heading "Daybreak Tasks" [level=1] [ref=e5]
    - paragraph [ref=e6]: Plan your day, one task at a time
  - main [ref=e7]:
    - generic [ref=e9]:
      - textbox "What do you need to do?" [ref=e10]
      - textbox "Add a note (optional)" [ref=e11]
      - generic [ref=e12]:
        - generic [ref=e13]: Importance
        - generic [ref=e14]: Category
      - generic [ref=e15]:
        - combobox [ref=e16]:
          - option "Low"
          - option "Medium" [selected]
          - option "High"
        - combobox [ref=e17]:
          - option "Work" [selected]
          - option "Social"
          - option "Home"
          - option "Hobby"
      - button "Create Task" [active] [ref=e19]
    - generic [ref=e20]:
      - combobox [ref=e21]:
        - option "All categories" [selected]
        - option "Work"
        - option "Social"
        - option "Home"
        - option "Hobby"
      - combobox [ref=e22]:
        - 'option "Priority: Low to High"'
        - 'option "Priority: High to Low" [selected]'
    - generic [ref=e23]:
      - generic [ref=e25]:
        - heading "Medium priority" [level=3] [ref=e26]
        - paragraph
        - paragraph [ref=e27]: "Importance: Medium"
        - paragraph [ref=e28]: "Category: Work"
        - generic [ref=e29]:
          - button "Mark Done" [ref=e30] [cursor=pointer]
          - button "Delete" [ref=e31] [cursor=pointer]
          - button "Edit" [ref=e32]
      - generic [ref=e34]:
        - heading "Low priority" [level=3] [ref=e35]
        - paragraph
        - paragraph [ref=e36]: "Importance: Low"
        - paragraph [ref=e37]: "Category: Work"
        - generic [ref=e38]:
          - button "Mark Done" [ref=e39] [cursor=pointer]
          - button "Delete" [ref=e40] [cursor=pointer]
          - button "Edit" [ref=e41]
      - generic [ref=e43]:
        - heading "High priority" [level=3] [ref=e44]
        - paragraph
        - paragraph [ref=e45]: "Importance: High"
        - paragraph [ref=e46]: "Category: Work"
        - generic [ref=e47]:
          - button "Mark Done" [ref=e48] [cursor=pointer]
          - button "Delete" [ref=e49] [cursor=pointer]
          - button "Edit" [ref=e50]
```

# Test source

```ts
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
  107 |   await expect(page.locator('.task-item')).toHaveCount(1);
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
> 166 |   await expect.soft(page.locator('.task-item h3')).toHaveText([
      |                                                    ^ Error: expect(locator).toHaveText(expected) failed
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
  208 |     category: 'Home',
  209 |   });
  210 | 
  211 |   const card = await openEditor(page, 'Buy milk');
  212 |   await card.getByPlaceholder('Title').fill('Buy bread');
  213 |   await card.getByRole('combobox').nth(0).selectOption('Low');
  214 |   await card.getByRole('combobox').nth(1).selectOption('Social');
  215 |   await card.getByRole('button', { name: 'Cancel' }).click();
  216 | 
  217 |   const unchanged = taskByTitle(page, 'Buy milk');
  218 |   await expect(unchanged).toBeVisible();
  219 |   await expect(unchanged.getByText('2 liters', { exact: true })).toBeVisible();
  220 |   await expect(unchanged.getByText('Importance: High', { exact: true })).toBeVisible();
  221 |   await expect(unchanged.getByText('Category: Home', { exact: true })).toBeVisible();
  222 | 
  223 |   // Cancel must not toggle completion as a side effect.
  224 |   await expect(unchanged.getByRole('button', { name: 'Mark Done' })).toBeVisible();
  225 | });
  226 | 
  227 | test('BUG 6 - category edit moves the task between filters and persists', async ({ page }) => {
  228 |   await createTask(page, { title: 'Team meeting', category: 'Work' });
  229 |   await createTask(page, { title: 'Gym', category: 'Social' });
  230 |   await createTask(page, { title: 'Clean desk', category: 'Home' });
  231 | 
  232 |   await filterSelect(page).selectOption('Social');
  233 |   await expect(page.locator('.task-item')).toHaveCount(1);
  234 |   await expect(page.getByRole('heading', { name: 'Gym', exact: true })).toBeVisible();
  235 | 
  236 |   const card = await openEditor(page, 'Gym');
  237 |   await card.getByRole('combobox').nth(1).selectOption('Home');
  238 |   await card.getByRole('button', { name: 'Save Changes' }).click();
  239 | 
  240 |   // The task changed category, so it must leave the Social filter.
  241 |   await expect(page.locator('.task-item')).toHaveCount(0);
  242 | 
  243 |   await filterSelect(page).selectOption('Home');
  244 |   const moved = taskByTitle(page, 'Gym');
  245 |   await expect(moved).toBeVisible();
  246 |   await expect(moved.getByText('Category: Home', { exact: true })).toBeVisible();
  247 | 
  248 |   // The category change must also survive a reload.
  249 |   await page.reload();
  250 |   await filterSelect(page).selectOption('Home');
  251 |   await expect(taskByTitle(page, 'Gym')).toBeVisible();
  252 |   await expect(taskByTitle(page, 'Gym')).toContainText('Category: Home');
  253 | });
  254 | 
```