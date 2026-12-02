import { test, expect } from '@playwright/test';

const API = 'https://petstore.swagger.io/v2';
const MY_ID = 1729405813;

test('an unknown pet returns 404', async ({ request }) => {
  const res = await request.get(`${API}/pet/987654321012`);
  expect(res.status()).toBe(404);
  const body = await res.json();
  expect(body.message).toBe('Pet not found');
});

test('my pet can be created and read back', async ({ request }) => {
  const created = await request.post(`${API}/pet`, {
    data: { id: MY_ID, name: 'Lab11-victor', photoUrls: [], status: 'available' },
  });
  expect(created.status()).toBe(200);

  const res = await request.get(`${API}/pet/${MY_ID}`);
  expect(res.status()).toBe(200);
  const pet = await res.json();
  expect(pet.name).toBe('Lab11-victor');
  expect(pet.status).toBe('available');

  await request.delete(`${API}/pet/${MY_ID}`);
});

test('my pet is gone after delete', async ({ request }) => {
  const id = MY_ID + 1;
  const created = await request.post(`${API}/pet`, {
    data: { id, name: 'Lab11-victor-del', photoUrls: [], status: 'available' },
  });
  expect(created.status()).toBe(200);

  const deleted = await request.delete(`${API}/pet/${id}`);
  expect(deleted.status()).toBe(200);

  const after = await request.get(`${API}/pet/${id}`);
  expect(after.status()).toBe(404);
});

test('order round trip: create, read back and delete', async ({ request }) => {
  const orderId = MY_ID + 2;
  const created = await request.post(`${API}/store/order`, {
    data: {
      id: orderId,
      petId: MY_ID,
      quantity: 2,
      shipDate: '2026-12-03T10:00:00.000Z',
      status: 'placed',
      complete: true,
    },
  });
  expect(created.status()).toBe(200);

  const res = await request.get(`${API}/store/order/${orderId}`);
  expect(res.status()).toBe(200);
  const order = await res.json();
  expect(order.quantity).toBe(2);
  expect(order.status).toBe('placed');

  const deleted = await request.delete(`${API}/store/order/${orderId}`);
  expect(deleted.status()).toBe(200);
});

test('findByStatus sold returns only sold pets', async ({ request }) => {
  const res = await request.get(`${API}/pet/findByStatus`, {
    params: { status: 'sold' },
  });
  expect(res.status()).toBe(200);
  const list = await res.json();
  expect(list.length).toBeGreaterThan(0);
  for (const pet of list) {
    expect(pet.status).toBe('sold');
  }
});

test('DOC-GAP: POST /pet without required name returns 405 Invalid input', async ({ request }) => {
  const id = MY_ID + 3;
  try {
    const res = await request.post(`${API}/pet`, {
      data: { id, photoUrls: [], status: 'available' },
    });
    expect(res.status()).toBe(405);
  } finally {
    await request.delete(`${API}/pet/${id}`);
  }
});
