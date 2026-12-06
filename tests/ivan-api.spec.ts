import { test, expect } from '@playwright/test';

const API = 'https://petstore.swagger.io/v2';
// Replace with a personal, unique 10-digit ID before reusing this file.
const MY_ID = 8612064831;

test('unknown pet returns 404 and a not-found message', async ({ request }) => {
  const res = await request.get(`${API}/pet/${MY_ID}`);
  expect(res.status()).toBe(404);
  expect(await res.json()).toMatchObject({ message: 'Pet not found' });
});

test('pet can be created, read back, and deleted', async ({ request }) => {
  const id = MY_ID + 1;
  const pet = { id, name: 'lab11-round-trip', photoUrls: [], status: 'available' };
  const created = await request.post(`${API}/pet`, { data: pet });
  expect(created.status()).toBe(200);

  try {
    const read = await request.get(`${API}/pet/${id}`);
    expect(read.status()).toBe(200);
    expect(await read.json()).toMatchObject({ id, name: pet.name });
  } finally {
    await request.delete(`${API}/pet/${id}`);
  }
  expect((await request.get(`${API}/pet/${id}`)).status()).toBe(404);
});

test('order can be created, read back, and deleted', async ({ request }) => {
  const id = MY_ID + 2;
  const order = {
    id,
    petId: 1,
    quantity: 2,
    shipDate: '2026-12-06T12:00:00.000Z',
    status: 'placed',
    complete: false,
  };
  const created = await request.post(`${API}/store/order`, { data: order });
  expect(created.status()).toBe(200);

  try {
    const read = await request.get(`${API}/store/order/${id}`);
    expect(read.status()).toBe(200);
    expect(await read.json()).toMatchObject({ id, quantity: 2 });
  } finally {
    await request.delete(`${API}/store/order/${id}`);
  }
});

test('findByStatus returns sold pets', async ({ request }) => {
  const res = await request.get(`${API}/pet/findByStatus`, {
    params: { status: 'sold' },
  });
  expect(res.status()).toBe(200);
  const pets = await res.json();
  expect(Array.isArray(pets)).toBe(true);
  for (const pet of pets) expect(pet.status).toBe('sold');
});

test('DOC-GAP: non-integer order id returns documented 400', async ({ request }) => {
  const res = await request.get(`${API}/store/order/abc`);
  expect(res.status()).toBe(400);
  const body = await res.json();
  expect(body.message).toBe('Invalid ID supplied');
});

test('missing order returns 404', async ({ request }) => {
  const res = await request.get(`${API}/store/order/${MY_ID + 5}`);
  expect(res.status()).toBe(404);
  expect(await res.json()).toMatchObject({ message: 'Order not found' });
});
