import { test, expect } from '@playwright/test';

const API = 'https://petstore.swagger.io/v2';

test('an unknown pet returns 404', async ({ request }) => {
  const res = await request.get(`${API}/pet/4021998000`);
  expect(res.status()).toBe(404);
  const body = await res.json();
  expect(body.message).toBe('Pet not found');
});