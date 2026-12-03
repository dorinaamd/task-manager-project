import { test, expect } from '@playwright/test';

const API = 'https://petstore.swagger.io/v2';
const MY_ID = 2405200555;

test('an unknown pet returns 404', async ({ request }) => {
  const res = await request.get(`${API}/pet/987654321012`);
  expect(res.status()).toBe(404);
  const body = await res.json();
  expect(body.message).toBe('Pet not found');
});


test('my pet can be created and read back', async ({ request }) => {
  const created = await request.post(`${API}/pet`, {
    data: { id: MY_ID, name: 'Lab11-cezara', photoUrls: [], status: 'available' },
  });
  expect(created.status()).toBe(200);

  const res = await request.get(`${API}/pet/${MY_ID}`);
  expect(res.status()).toBe(200);
  const pet = await res.json();
  expect(pet.name).toBe('Lab11-cezara');
  expect(pet.status).toBe('available');

  await request.delete(`${API}/pet/${MY_ID}`);
});

test('my pet is gone after delete', async ({ request }) => {
  const deletePetId = MY_ID + 1;

  const created = await request.post(`${API}/pet`, {
    data: { id: deletePetId, name: 'Lab11-temp-pet', photoUrls: [], status: 'available' },
  });
  expect(created.status()).toBe(200);

  const deleted = await request.delete(`${API}/pet/${deletePetId}`);
  expect(deleted.status()).toBe(200);

  const afterDelete = await request.get(`${API}/pet/${deletePetId}`);
  expect(afterDelete.status()).toBe(404);
});



test('order round trip: create, check quantity, and delete', async ({ request }) => {
  const orderId = MY_ID + 2;

  const created = await request.post(`${API}/store/order`, {
    data: {
      id: orderId,
      petId: orderId,
      quantity: 2,
      shipDate: '2026-12-03T12:00:00.000Z',
      status: 'placed',
      complete: true,
    },
  });
  expect(created.status()).toBe(200);

  const fetched = await request.get(`${API}/store/order/${orderId}`);
  expect(fetched.status()).toBe(200);
  const order = await fetched.json();
  expect(order.quantity).toBe(2);

  const deleted = await request.delete(`${API}/store/order/${orderId}`);
  expect(deleted.status()).toBe(200);
});

test('findByStatus with sold returns only sold pets', async ({ request }) => {
  const res = await request.get(`${API}/pet/findByStatus`, {
    params: { status: 'sold' },
  });
  expect(res.status()).toBe(200);

  const list = await res.json();
  expect(Array.isArray(list)).toBe(true);
  expect(list.length).toBeGreaterThan(0);

  for (const pet of list) {
    expect(pet.status).toBe('sold');
  }
});

test('DOC-GAP POST /store/order with empty body should return 400 per docs', async ({ request }) => {
  const res = await request.post(`${API}/store/order`, {
    data: {},
  });

  // Dacă serverul a salvat o comandă cu ID generat la răspunsul 200, încercăm să curățăm
  if (res.status() === 200) {
    const body = await res.json();
    if (body && body.id) {
      await request.delete(`${API}/store/order/${body.id}`);
    }
  }

  expect(res.status()).toBe(400);
});


