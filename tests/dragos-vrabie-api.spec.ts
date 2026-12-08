import { test, expect } from '@playwright/test';

const API = 'https://petstore.swagger.io/v2';
const uniqueId = () => Date.now() * 1000 + Math.floor(Math.random() * 1000);

test('an unknown pet returns 404', async ({ request }) => {
  const res = await request.get(`${API}/pet/987654321012`);
  expect(res.status()).toBe(404);
  const body = await res.json();
  expect(body.message).toBe('Pet not found');
});

test.describe('a pet of my own', () => {
  let petId: number;

  test.beforeEach(async ({ request }) => {
    petId = uniqueId();
    const res = await request.post(`${API}/pet`, {
      data: { id: petId, name: 'Lab11-dragos', photoUrls: [], status: 'available' },
    });
    expect(res).toBeOK();
  });

  test.afterEach(async ({ request }) => {
    await request.delete(`${API}/pet/${petId}`);
  });

  test('can be read back with the same data', async ({ request }) => {
    const res = await request.get(`${API}/pet/${petId}`);
    expect(res.status()).toBe(200);
    const pet = await res.json();
    expect(pet.name).toBe('Lab11-dragos');
    expect(pet.status).toBe('available');
  });

  test('is gone after delete', async ({ request }) => {
    const del = await request.delete(`${API}/pet/${petId}`);
    expect(del.status()).toBe(200);
    const res = await request.get(`${API}/pet/${petId}`);
    expect(res.status()).toBe(404);
  });
});

test.describe('an order of my own', () => {
  let orderId: number;

  test.beforeEach(async ({ request }) => {
    orderId = uniqueId();
    const res = await request.post(`${API}/store/order`, {
      data: { id: orderId, petId: orderId, quantity: 2, status: 'placed', complete: false },
    });
    expect(res.status()).toBe(200);
  });

  // Runs even when a test fails. A 404 here is fine: the test already deleted the order.
  test.afterEach(async ({ request }) => {
    await request.delete(`${API}/store/order/${orderId}`);
  });

  // Option A: order round trip (table row T01).
  test('can be read back with the same quantity and status', async ({ request }) => {
    const res = await request.get(`${API}/store/order/${orderId}`);
    expect(res.status()).toBe(200);
    const order = await res.json();
    expect(order.id).toBe(orderId);
    expect(order.quantity).toBe(2);
    expect(order.status).toBe('placed');
  });

  // Option C: delete an order twice (table rows T09a and T09b).
  test('a second delete returns 404 Order Not Found', async ({ request }) => {
    const first = await request.delete(`${API}/store/order/${orderId}`);
    expect(first.status()).toBe(200);

    const second = await request.delete(`${API}/store/order/${orderId}`);
    expect(second.status()).toBe(404);
    const body = await second.json();
    expect(body.message).toBe('Order Not Found');
  });
});

// Option E: starred row T06. Swagger UI refuses to send it ("Value must be an integer").
// Expects 400 Invalid Order, the response the docs list for POST /store/order.
test('DOC-GAP: an order with quantity "two" returns 400 Invalid Order', async ({ request }) => {
  const orderId = uniqueId();
  const res = await request.post(`${API}/store/order`, {
    data: { id: orderId, petId: orderId, quantity: 'two', status: 'placed' },
  });
  // Clean up in case the server saved it anyway.
  await request.delete(`${API}/store/order/${orderId}`);
  expect(res.status()).toBe(400);
});
