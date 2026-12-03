import { test, expect } from '@playwright/test';

const API = 'https://petstore.swagger.io/v2';
const MY_ID = 1837296045;

test('GET a missing pet returns 404', async ({ request }) => {
  const response = await request.get(`${API}/pet/987654321012`);

  expect(response.status()).toBe(404);

  const body = await response.json();
  expect(body.message).toBe('Pet not found');
});


test('POST creates a valid pet', async ({ request }) => {
  const response = await request.post(`${API}/pet`, {
    data: {
      id: MY_ID,
      name: 'Rex',
      photoUrls: [],
      status: 'available'
    }
  });

  expect(response.status()).toBe(200);

  const body = await response.json();

  expect(body.id).toBe(MY_ID);
  expect(body.name).toBe('Rex');
  expect(body.status).toBe('available');
});

test('GET returns the created pet', async ({ request }) => {
  const id = Date.now();

  const created = await request.post(`${API}/pet`, {
    data: {
      id,
      name: 'Rex',
      photoUrls: [],
      status: 'available'
    }
  });

  expect(created.status()).toBe(200);

  try {
    const response = await request.get(`${API}/pet/${id}`);

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.id).toBe(id);
    expect(body.name).toBe('Rex');
    expect(body.status).toBe('available');
  } finally {
    await request.delete(`${API}/pet/${id}`);
  }
});


test('DELETE removes a pet', async ({ request }) => {
  const id = Date.now();

  const created = await request.post(`${API}/pet`, {
    data: {
      id,
      name: 'Rex',
      photoUrls: [],
      status: 'available'
    }
  });

  expect(created.status()).toBe(200);

  const deleted = await request.delete(`${API}/pet/${id}`);

  expect(deleted.status()).toBe(200);

  const response = await request.get(`${API}/pet/${id}`);

  expect(response.status()).toBe(404);

  const body = await response.json();
  expect(body.message).toBe('Pet not found');
});


test('POST rejects a pet without name', async ({ request }) => {
  const id = Date.now();

  const response = await request.post(`${API}/pet`, {
    data: {
      id,
      photoUrls: [],
      status: 'available'
    }
  });

  try {
    expect(response.status()).toBe(405);
  } finally {
    if (response.ok()) {
      await request.delete(`${API}/pet/${id}`);
    }
  }
});


test('POST rejects an order with invalid quantity type', async ({ request }) => {
  const response = await request.post(`${API}/store/order`, {
    data: {
      id: MY_ID,
      petId: MY_ID,
      quantity: 'two',
      shipDate: new Date().toISOString(),
      status: 'placed',
      complete: false
    }
  });

  expect(response.status()).toBe(400);
});