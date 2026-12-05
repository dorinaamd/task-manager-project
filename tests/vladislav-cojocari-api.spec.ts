import { test, expect } from '@playwright/test';

const API = 'https://petstore.swagger.io/v2';
const MY_ID = 1290320263; // my id from Step 1

test('an unknown pet returns 404', async ({ request }) => {
  const res = await request.get(`${API}/pet/987654321012`);
  expect(res.status()).toBe(404);
  const body = await res.json();
  expect(body.message).toBe('Pet not found');
});

test('my pet can be created and read back', async ({ request }) => {
  const created = await request.post(`${API}/pet`, {
    data: { id: MY_ID, name: 'Lab11-vlad', photoUrls: [], status: 'available' },
  });
  expect(created.status()).toBe(200);
  const res = await request.get(`${API}/pet/${MY_ID}`);
  expect(res.status()).toBe(200);
  const pet = await res.json();
  expect(pet.name).toBe('Lab11-vlad');
  expect(pet.status).toBe('available');
  await request.delete(`${API}/pet/${MY_ID}`);
});

test('my pet is gone after delete', async ({ request }) => {
  const id = MY_ID + 1;
  const created = await request.post(`${API}/pet`, {
    data: { id, name: 'Lab11-vlad-delete', photoUrls: [], status: 'available' },
  });
  expect(created.status()).toBe(200);
  const deleted = await request.delete(`${API}/pet/${id}`);
  expect(deleted.status()).toBe(200);
  const res = await request.get(`${API}/pet/${id}`);
  expect(res.status()).toBe(404);
});

// A: order round trip (T01)
test('an order can be created, read back with the same quantity and deleted', async ({ request }) => {
  const id = MY_ID + 2;
  const created = await request.post(`${API}/store/order`, {
    data: { id, petId: MY_ID, quantity: 2, shipDate: '2026-12-10T10:00:00.000Z', status: 'placed', complete: false },
  });
  expect(created.status()).toBe(200);
  const res = await request.get(`${API}/store/order/${id}`);
  expect(res.status()).toBe(200);
  const order = await res.json();
  expect(order.quantity).toBe(2);
  expect(order.status).toBe('placed');
  const deleted = await request.delete(`${API}/store/order/${id}`);
  expect(deleted.status()).toBe(200);
});

// C: deleting an order twice (T07)
test('deleting the same order a second time returns 404', async ({ request }) => {
  const id = MY_ID + 3;
  await request.post(`${API}/store/order`, {
    data: { id, petId: MY_ID, quantity: 1, status: 'placed' },
  });
  const first = await request.delete(`${API}/store/order/${id}`);
  expect(first.status()).toBe(200);
  const second = await request.delete(`${API}/store/order/${id}`);
  expect(second.status()).toBe(404);
  const body = await second.json();
  expect(body.message).toBe('Order Not Found');
});

// F: docs list "400 Invalid Order" for POST /store/order; quantity is an integer (T04, bug report)
test('DOC-GAP: an order with quantity as text is rejected with 400 Invalid Order', async ({ request }) => {
  const id = MY_ID + 4;
  const res = await request.post(`${API}/store/order`, {
    data: { id, petId: MY_ID, quantity: 'two', status: 'placed' },
  });
  await request.delete(`${API}/store/order/${id}`);
  expect(res.status()).toBe(400);
});
