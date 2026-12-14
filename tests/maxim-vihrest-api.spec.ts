import { test, expect } from '@playwright/test';

const API = 'https://petstore.swagger.io/v2';

test.describe('Petstore API — Store', () => {
  test('GET /store/inventory returns inventory', async ({ request }) => {
    const response = await request.get(`${API}/store/inventory`);
    expect(response.status()).toBe(200);
    expect(await response.json()).toBeTruthy();
  });

  test('POST /store/order creates an order', async ({ request }) => {
    const response = await request.post(`${API}/store/order`, {
      data: {
        id: 7148264101,
        petId: 123,
        quantity: 2,
        status: 'placed',
        complete: true,
      },
    });
    expect(response.status()).toBe(200);
    expect((await response.json()).id).toBe(7148264101);
  });

  test('GET /store/order/7148264101 returns the order', async ({ request }) => {
    const response = await request.get(`${API}/store/order/7148264101`);
    expect(response.status()).toBe(200);
  });

  test('DELETE /store/order/7148264101 deletes the order', async ({ request }) => {
    const response = await request.delete(`${API}/store/order/7148264101`);
    expect(response.status()).toBe(200);
  });

  test('GET /store/order/7148264101 returns 404 after deletion', async ({ request }) => {
    const response = await request.get(`${API}/store/order/7148264101`);
    expect(response.status()).toBe(404);
  });

  test('POST /store/order accepts an empty body (observed behavior)', async ({ request }) => {
    const response = await request.post(`${API}/store/order`, { data: {} });
    expect(response.status()).toBe(200);
  });
});