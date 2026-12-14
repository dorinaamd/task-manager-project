
import { test, expect } from '@playwright/test';

const API = 'https://petstore.swagger.io/v2';

test.describe('Petstore API — Store', () => {
  test('GET /store/inventory returns inventory', async ({ request }) => {
    const response = await request.get(`${API}/store/inventory`);
    expect(response.status()).toBe(200);
    expect(await response.json()).toBeTruthy();
  });

  test('POST /store/order creates and deletes an order', async ({ request }) => {
    const id = 7148264201;

    const response = await request.post(`${API}/store/order`, {
      data: {
        id,
        petId: 123,
        quantity: 2,
        status: 'placed',
        complete: true,
      },
    });

    expect(response.status()).toBe(200);
    expect((await response.json()).id).toBe(id);

    const cleanup = await request.delete(`${API}/store/order/${id}`);
    expect(cleanup.status()).toBe(200);
  });

  test('GET /store/order returns an existing order', async ({ request }) => {
    const id = 7148264202;

    await request.post(`${API}/store/order`, {
      data: { id, petId: 123, quantity: 1, status: 'placed', complete: false },
    });

    const response = await request.get(`${API}/store/order/${id}`);
    expect(response.status()).toBe(200);
    expect((await response.json()).id).toBe(id);

    await request.delete(`${API}/store/order/${id}`);
  });

  test('DELETE /store/order deletes an order', async ({ request }) => {
    const id = 7148264203;

    await request.post(`${API}/store/order`, {
      data: { id, petId: 123, quantity: 1, status: 'placed', complete: false },
    });

    const response = await request.delete(`${API}/store/order/${id}`);
    expect(response.status()).toBe(200);
  });

  test('GET /store/order returns 404 after deletion', async ({ request }) => {
    const id = 7148264204;

    await request.post(`${API}/store/order`, {
      data: { id, petId: 123, quantity: 1, status: 'placed', complete: false },
    });

    await request.delete(`${API}/store/order/${id}`);

    const response = await request.get(`${API}/store/order/${id}`);
    expect(response.status()).toBe(404);
  });

  test('DOC-GAP: POST /store/order should reject an empty order', async ({ request }) => {
    const response = await request.post(`${API}/store/order`, {
      data: {},
    });

    expect(response.status()).toBe(400);
  });
});
