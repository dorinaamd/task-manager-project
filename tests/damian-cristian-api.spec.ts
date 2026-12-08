import { test, expect } from '@playwright/test';

// Lab 11 - Damian Cristian (TI-241)
// API tests for the public Swagger Petstore. No browser: only the `request` fixture.
// Every test that creates data uses its own id and deletes what it created.

const API = 'https://petstore.swagger.io/v2';
const MY_ID = 1021220267; // my 10-digit id (see docs/damian-cristian/lab-11-api.md)

test('an unknown pet returns 404 with "Pet not found"', async ({ request }) => {
  const res = await request.get(`${API}/pet/987654321012`);
  expect(res.status()).toBe(404);
  const body = await res.json();
  expect(body.message).toBe('Pet not found');
});

test('my pet can be created and read back', async ({ request }) => {
  const created = await request.post(`${API}/pet`, {
    data: { id: MY_ID, name: 'Lab11-damian', photoUrls: [], status: 'available' },
  });
  expect(created.status()).toBe(200);

  const res = await request.get(`${API}/pet/${MY_ID}`);
  expect(res.status()).toBe(200);
  const pet = await res.json();
  expect(pet.id).toBe(MY_ID);
  expect(pet.name).toBe('Lab11-damian');
  expect(pet.status).toBe('available');

  await request.delete(`${API}/pet/${MY_ID}`);
});

test('my pet is gone after delete', async ({ request }) => {
  const petId = MY_ID + 1;
  const created = await request.post(`${API}/pet`, {
    data: { id: petId, name: 'Lab11-damian-temp', photoUrls: [], status: 'pending' },
  });
  expect(created.status()).toBe(200);

  const deleted = await request.delete(`${API}/pet/${petId}`);
  expect(deleted.status()).toBe(200);

  const res = await request.get(`${API}/pet/${petId}`);
  expect(res.status()).toBe(404);
});

test('an order round trip keeps quantity and status', async ({ request }) => {
  const orderId = MY_ID + 2;
  const created = await request.post(`${API}/store/order`, {
    data: { id: orderId, petId: MY_ID, quantity: 3, status: 'approved', complete: false },
  });
  expect(created.status()).toBe(200);

  const res = await request.get(`${API}/store/order/${orderId}`);
  expect(res.status()).toBe(200);
  const order = await res.json();
  expect(order.id).toBe(orderId);
  expect(order.quantity).toBe(3);
  expect(order.status).toBe('approved');

  await request.delete(`${API}/store/order/${orderId}`);
});

test('findByStatus=sold returns only sold pets', async ({ request }) => {
  const res = await request.get(`${API}/pet/findByStatus`, { params: { status: 'sold' } });
  expect(res.status()).toBe(200);
  const pets = await res.json();
  expect(Array.isArray(pets)).toBe(true);
  expect(pets.length).toBeGreaterThan(0);
  for (const p of pets) expect(p.status).toBe('sold');
});

test('deleting the same order twice answers 200, then 404', async ({ request }) => {
  const orderId = MY_ID + 3;
  const created = await request.post(`${API}/store/order`, {
    data: { id: orderId, petId: MY_ID, quantity: 1, status: 'placed', complete: false },
  });
  expect(created.status()).toBe(200);

  const first = await request.delete(`${API}/store/order/${orderId}`);
  expect(first.status()).toBe(200);

  const second = await request.delete(`${API}/store/order/${orderId}`);
  expect(second.status()).toBe(404);
  expect((await second.json()).message).toBe('Order Not Found');
});

// Red on purpose: the docs allow only placed | approved | delivered and list
// "400 Invalid Order", but the API saves any status. Matches T04 and the bug report.
test('DOC-GAP: an order with a status outside the enum is rejected with 400', async ({ request }) => {
  const orderId = MY_ID + 4;
  const res = await request.post(`${API}/store/order`, {
    data: { id: orderId, petId: MY_ID, quantity: 1, status: 'lost', complete: false },
  });
  const status = res.status();
  // clean up first, so a failed assertion does not leave the order behind
  await request.delete(`${API}/store/order/${orderId}`);

  expect(status).toBe(400);
});
