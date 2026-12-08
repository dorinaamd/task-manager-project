import { test, expect } from '@playwright/test';

const API = 'https://petstore.swagger.io/v2';
const MY_ID = 2412410020; // my id (TI-241, no. 02); every test uses its own MY_ID + n

test('an unknown pet returns 404 with "Pet not found"', async ({ request }) => {
  const res = await request.get(`${API}/pet/${MY_ID + 9}`);
  expect(res.status()).toBe(404);
  const body = await res.json();
  expect(body.message).toBe('Pet not found');
});

test('my pet can be created and read back', async ({ request }) => {
  const created = await request.post(`${API}/pet`, {
    data: { id: MY_ID, name: 'Lab11-ciubotaru', photoUrls: [], status: 'available' },
  });
  expect(created.status()).toBe(200);
  const res = await request.get(`${API}/pet/${MY_ID}`);
  expect(res.status()).toBe(200);
  const pet = await res.json();
  expect(pet.name).toBe('Lab11-ciubotaru');
  expect(pet.status).toBe('available');
  await request.delete(`${API}/pet/${MY_ID}`);
});

test('my pet is gone after delete', async ({ request }) => {
  await request.post(`${API}/pet`, {
    data: { id: MY_ID + 1, name: 'Lab11-delete-me', photoUrls: [], status: 'available' },
  });
  const deleted = await request.delete(`${API}/pet/${MY_ID + 1}`);
  expect(deleted.status()).toBe(200);
  const res = await request.get(`${API}/pet/${MY_ID + 1}`);
  expect(res.status()).toBe(404);
});

// A: order round trip — create, read back, check quantity, delete.
test('an order can be created and read back with the same quantity', async ({ request }) => {
  const created = await request.post(`${API}/store/order`, {
    data: { id: MY_ID + 2, petId: MY_ID, quantity: 2, shipDate: '2026-12-05T10:00:00.000Z', status: 'placed', complete: false },
  });
  expect(created.status()).toBe(200);
  const res = await request.get(`${API}/store/order/${MY_ID + 2}`);
  expect(res.status()).toBe(200);
  const order = await res.json();
  expect(order.quantity).toBe(2);
  expect(order.status).toBe('placed');
  await request.delete(`${API}/store/order/${MY_ID + 2}`);
});

// C: deleting the same order twice — the second delete is 404 "Order Not Found".
test('deleting an order twice returns 404 the second time', async ({ request }) => {
  await request.post(`${API}/store/order`, {
    data: { id: MY_ID + 3, petId: MY_ID, quantity: 1, status: 'placed', complete: false },
  });
  const first = await request.delete(`${API}/store/order/${MY_ID + 3}`);
  expect(first.status()).toBe(200);
  const second = await request.delete(`${API}/store/order/${MY_ID + 3}`);
  expect(second.status()).toBe(404);
  expect((await second.json()).message).toBe('Order Not Found');
});

// DOC-GAP (expected RED): the docs list "400 Invalid Order" for POST /store/order,
// and a negative quantity is not a valid order. The API answers 200 and saves quantity -5 (bug report, T04).
test('DOC-GAP: an order with quantity -5 is rejected with 400 Invalid Order', async ({ request }) => {
  try {
    const res = await request.post(`${API}/store/order`, {
      data: { id: MY_ID + 4, petId: MY_ID, quantity: -5, shipDate: '2026-12-05T10:00:00.000Z', status: 'placed', complete: false },
    });
    expect(res.status()).toBe(400);
  } finally {
    await request.delete(`${API}/store/order/${MY_ID + 4}`);
  }
});
