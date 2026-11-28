import { test, expect } from '@playwright/test';

test.use({ trace: 'retain-on-failure' });

const API = 'https://petstore.swagger.io/v2';

// A new id on every run: time in ms plus a random tail (stays below 2^53).
const uniqueId = () => Date.now() * 1000 + Math.floor(Math.random() * 1000);

// Step 6 · first API test
test('an unknown pet returns 404', async ({ request }) => {
  const res = await request.get(`${API}/pet/987654321012`);
  expect(res.status()).toBe(404);
  const body = await res.json();
  expect(body.message).toBe('Pet not found');
});

// Step 7 · create, read back, clean up
test.describe('a pet of my own', () => {
  let petId: number;

  test.beforeEach(async ({ request }) => {
    petId = uniqueId();
    const res = await request.post(`${API}/pet`, {
      data: { id: petId, name: 'Lab11-belenichi', photoUrls: [], status: 'available' },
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
    expect(pet.name).toBe('Lab11-belenichi');
    expect(pet.status).toBe('available');
  });

  test('is gone after delete', async ({ request }) => {
    const del = await request.delete(`${API}/pet/${petId}`);
    expect(del.status()).toBe(200);

    const res = await request.get(`${API}/pet/${petId}`);
    expect(res.status()).toBe(404);
  });
});

// Step 8 · my own tests
test.describe('an order of my own', () => {
  let orderId: number;

  test.beforeEach(() => {
    orderId = uniqueId();
  });

  test.afterEach(async ({ request }) => {
    await request.delete(`${API}/store/order/${orderId}`);
  });

  // A · round trip (T01)
  test('an order can be created and read back with the same quantity', async ({ request }) => {
    const created = await request.post(`${API}/store/order`, {
      data: { id: orderId, petId: orderId, quantity: 2, status: 'placed', complete: false },
    });
    expect(created.status()).toBe(200);

    const res = await request.get(`${API}/store/order/${orderId}`);
    expect(res.status()).toBe(200);
    const order = await res.json();
    expect(order.id).toBe(orderId);
    expect(order.quantity).toBe(2);
    expect(order.status).toBe('placed');
  });

  // C · delete twice (T08)
  test('deleting an order twice returns 404 the second time', async ({ request }) => {
    await request.post(`${API}/store/order`, {
      data: { id: orderId, petId: orderId, quantity: 1, status: 'placed' },
    });

    const first = await request.delete(`${API}/store/order/${orderId}`);
    expect(first.status()).toBe(200);

    const second = await request.delete(`${API}/store/order/${orderId}`);
    expect(second.status()).toBe(404);
    const body = await second.json();
    expect(body.message).toBe('Order Not Found');
  });

  // F · red on purpose (T04 / bug report): the docs promise, the API breaks.
  // Docs: status enum = placed, approved, delivered; response 400 Invalid Order.
  test('DOC-GAP: an order with a status outside the list is rejected with 400', async ({ request }) => {
    const res = await request.post(`${API}/store/order`, {
      data: { id: orderId, petId: orderId, quantity: 1, status: 'shipped' },
    });
    expect(res.status()).toBe(400);
  });
});
