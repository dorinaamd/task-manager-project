import { expect, test } from '@playwright/test';

const API = 'https://petstore.swagger.io/v2';
const MY_ID = 7316042895;

test('an unknown pet returns 404', async ({ request }) => {
  const response = await request.get(`${API}/pet/${MY_ID + 9}`);

  expect(response.status()).toBe(404);
  const body = await response.json();
  expect(body.message).toBe('Pet not found');
});

test('my pet can be created and read back', async ({ request }) => {
  const id = MY_ID;
  const before = await request.get(`${API}/pet/${id}`);
  expect(before.status()).toBe(404);

  let created = false;
  try {
    const response = await request.post(`${API}/pet`, {
      data: { id, name: 'Lab11-reul-alexei', photoUrls: [], status: 'available' },
    });
    created = response.status() === 200;
    expect(response.status()).toBe(200);

    const readBack = await request.get(`${API}/pet/${id}`);
    expect(readBack.status()).toBe(200);
    const pet = await readBack.json();
    expect(pet.name).toBe('Lab11-reul-alexei');
    expect(pet.status).toBe('available');
  } finally {
    if (created) {
      const cleanup = await request.delete(`${API}/pet/${id}`);
      expect(cleanup.status()).toBe(200);
    }
  }
});

test('my pet is gone after delete', async ({ request }) => {
  const id = MY_ID + 1;
  const before = await request.get(`${API}/pet/${id}`);
  expect(before.status()).toBe(404);

  let created = false;
  try {
    const response = await request.post(`${API}/pet`, {
      data: { id, name: 'Lab11-reul-delete', photoUrls: [], status: 'available' },
    });
    created = response.status() === 200;
    expect(response.status()).toBe(200);

    const deletion = await request.delete(`${API}/pet/${id}`);
    expect(deletion.status()).toBe(200);
    created = false;

    const after = await request.get(`${API}/pet/${id}`);
    expect(after.status()).toBe(404);
  } finally {
    if (created) {
      const cleanup = await request.delete(`${API}/pet/${id}`);
      expect(cleanup.status()).toBe(200);
    }
  }
});

test('store inventory contains non-negative integer counts', async ({ request }) => {
  const response = await request.get(`${API}/store/inventory`);

  expect(response.status()).toBe(200);
  const inventory: unknown = await response.json();
  if (
    inventory === null ||
    typeof inventory !== 'object' ||
    Array.isArray(inventory)
  ) {
    throw new Error('Expected inventory response to be a JSON object');
  }

  for (const count of Object.values(inventory)) {
    expect(typeof count).toBe('number');
    if (typeof count === 'number') {
      expect(Number.isInteger(count)).toBe(true);
      expect(count).toBeGreaterThanOrEqual(0);
    }
  }
});

test('an unknown order returns 404', async ({ request }) => {
  const response = await request.get(`${API}/store/order/${MY_ID}`);

  expect(response.status()).toBe(404);
  const body = await response.json();
  expect(body.message).toBe('Order not found');
});

test('DOC-GAP: a non-integer order id returns the documented 400', async ({ request }) => {
  const response = await request.get(`${API}/store/order/not-a-number`);

  expect(response.status()).toBe(400);
});
