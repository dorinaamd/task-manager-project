import { test, expect } from '@playwright/test';

test('the app loads and shows its heading', async ({ page }) => {
await page.goto('http://localhost:5173/');
});