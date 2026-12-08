import { test, expect } from '@playwright/test';

const API = 'https://petstore.swagger.io/v2';
const MY_ID = 1742958316; // my id from Step 1

test('an unknown pet returns 404', async ({ request }) => {
  const res = await request.get(`${API}/pet/987654321012`);
  expect(res.status()).toBe(404);
  const body = await res.json();
  expect(body.message).toBe('Pet not found');
});

test('my pet can be created and read back', async ({ request }) => {
  const created = await request.post(`${API}/pet`, {
    data: { id: MY_ID, name: 'Lab11-cosmin', photoUrls: [], status: 'available' },
  });
  expect(created.status()).toBe(200);

  const res = await request.get(`${API}/pet/${MY_ID}`);
  expect(res.status()).toBe(200);
  const pet = await res.json();
  expect(pet.name).toBe('Lab11-cosmin');
  expect(pet.status).toBe('available');

  await request.delete(`${API}/pet/${MY_ID}`);
});

test('my pet is gone after delete', async ({ request }) => {
  const id = MY_ID + 1;
  await request.post(`${API}/pet`, {
    data: { id, name: 'Lab11-cosmin-delete', photoUrls: [], status: 'available' },
  });

  const deleted = await request.delete(`${API}/pet/${id}`);
  expect(deleted.status()).toBe(200);

  const res = await request.get(`${API}/pet/${id}`);
  expect(res.status()).toBe(404);
});

// A: order round trip
test('my order can be created and read back with the same quantity', async ({ request }) => {
  const id = MY_ID + 2;
  const created = await request.post(`${API}/store/order`, {
    data: { id, petId: MY_ID, quantity: 3, status: 'placed', complete: false },
  });
  expect(created.status()).toBe(200);

  const res = await request.get(`${API}/store/order/${id}`);
  expect(res.status()).toBe(200);
  const order = await res.json();
  expect(order.quantity).toBe(3);
  expect(order.status).toBe('placed');

  await request.delete(`${API}/store/order/${id}`);
});

// B: findByStatus
test('findByStatus sold returns only sold pets', async ({ request }) => {
  const res = await request.get(`${API}/pet/findByStatus`, { params: { status: 'sold' } });
  expect(res.status()).toBe(200);
  const pets = await res.json();
  expect(pets.length).toBeGreaterThan(0);
  for (const p of pets) expect(p.status).toBe('sold');
});

// DOC-GAP: docs list "400 Invalid Order" for POST /store/order
test('DOC-GAP: an order with negative quantity returns 400 Invalid Order', async ({ request }) => {
  const id = MY_ID + 3;
  const res = await request.post(`${API}/store/order`, {
    data: { id, petId: MY_ID, quantity: -5, status: 'placed', complete: false },
  });
  const status = res.status();
  await request.delete(`${API}/store/order/${id}`); // clean up before the check
  expect(status).toBe(400);
});
