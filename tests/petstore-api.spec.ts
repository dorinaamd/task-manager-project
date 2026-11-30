import { test, expect } from '@playwright/test';

const api = 'https://petstore.swagger.io/v2';

test.describe('Swagger Petstore GET /store/order/{orderId}', () => {
  test('returns a saved order for a known ID (1)', async ({ request }) => {
    const response = await request.get(`${api}/store/order/1`);
    expect(response.status()).toBe(200);

    const order = await response.json();
    expect(order.id).toBe(1);
    expect(order).toHaveProperty('petId');
    expect(order).toHaveProperty('quantity');
    expect(['placed', 'approved', 'delivered']).toContain(order.status);
  });

  test('returns a saved order for another known ID (5)', async ({ request }) => {
    const response = await request.get(`${api}/store/order/5`);
    expect(response.status()).toBe(200);

    const order = await response.json();
    expect(order.id).toBe(5);
    expect(order).toHaveProperty('petId');
    expect(order).toHaveProperty('quantity');
    expect(['placed', 'approved', 'delivered']).toContain(order.status);
  });

  test('returns 404 when the order does not exist', async ({ request }) => {
    const response = await request.get(`${api}/store/order/999999`);
    expect(response.status()).toBe(404);
    await expect(response.json()).resolves.toMatchObject({ message: 'Order not found' });
  });

  test('returns 400 when the order ID is not an integer', async ({ request }) => {
    const response = await request.get(`${api}/store/order/abc`);
    expect(response.status()).toBe(400);
  });

  test('returns 404 for an integer ID with no matching order', async ({ request }) => {
    const response = await request.get(`${api}/store/order/0`);
    expect(response.status()).toBe(404);
    await expect(response.json()).resolves.toMatchObject({ message: 'Order not found' });
  });
});
