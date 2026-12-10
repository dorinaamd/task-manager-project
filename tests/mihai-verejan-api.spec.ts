import { test, expect } from '@playwright/test';

const API = 'https://petstore.swagger.io/v2';

// A new id on every run: time in ms plus a random tail (stays below 2^53, so no rounding).
const uniqueId = () => Date.now() * 1000 + Math.floor(Math.random() * 1000);

// 1 · Step 6
test('an unknown pet returns 404', async ({ request }) => {
  const res = await request.get(`${API}/pet/987654321012`);
  expect(res.status()).toBe(404);
  const body = await res.json();
  expect(body.message).toBe('Pet not found');
});

// 2–3 · Step 7
test.describe('a pet of my own', () => {
  let petId: number;

  test.beforeEach(async ({ request }) => {
    petId = uniqueId();
    const res = await request.post(`${API}/pet`, {
      data: { id: petId, name: 'Lab11-mihai', photoUrls: [], status: 'available' },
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
    expect(pet.name).toBe('Lab11-mihai');
    expect(pet.status).toBe('available');
  });

  test('is gone after delete', async ({ request }) => {
    const deleted = await request.delete(`${API}/pet/${petId}`);
    expect(deleted.status()).toBe(200);

    const res = await request.get(`${API}/pet/${petId}`);
    expect(res.status()).toBe(404);
  });
});

// 4 · Step 8, option B
test('findByStatus sold returns only sold pets', async ({ request }) => {
  const res = await request.get(`${API}/pet/findByStatus`, { params: { status: 'sold' } });
  expect(res.status()).toBe(200);
  const list = await res.json();
  expect(Array.isArray(list)).toBe(true);
  for (const p of list) expect(p.status).toBe('sold');
});

// 5 · Step 8, option C (table row T08)
test('deleting an order twice returns 404 the second time', async ({ request }) => {
  const orderId = uniqueId();
  const created = await request.post(`${API}/store/order`, {
    data: { id: orderId, petId: 1, quantity: 2, status: 'placed', complete: false },
  });
  expect(created.status()).toBe(200);

  const first = await request.delete(`${API}/store/order/${orderId}`);
  expect(first.status()).toBe(200);

  const second = await request.delete(`${API}/store/order/${orderId}`);
  expect(second.status()).toBe(404);
  const body = await second.json();
  expect(body.message).toBe('Order Not Found');
});

// 6 · Step 8, option F: the bug from my report (table row T10). Red until the API is fixed.
test('DOC-GAP: POST /pet without a name is rejected with 405', async ({ request }) => {
  const petId = uniqueId();
  try {
    const res = await request.post(`${API}/pet`, {
      data: { id: petId, photoUrls: [], status: 'available' }, // `name` is required by the docs
    });
    // Docs: Pet.required = [name, photoUrls]; POST /pet lists only 405 "Invalid input".
    expect(res.status()).toBe(405);
  } finally {
    await request.delete(`${API}/pet/${petId}`); // clean up if the API saved it anyway
  }
});
