import { test, expect } from '@playwright/test';

const API = 'https://petstore.swagger.io/v2';
const MY_ID = 1012200612;

const uniqueId = () =>
  Date.now() * 1000 + Math.floor(Math.random() * 1000);

test('an unknown pet returns 404', async ({ request }) => {
  const res = await request.get(`${API}/pet/987654321012`);

  expect(res.status()).toBe(404);
  const body = await res.json();
  expect(body.message).toBe('Pet not found');
});

test.describe('a pet of my own', () => {
  let petId: number;

  test.beforeEach(async ({ request }) => {
    petId = uniqueId();
    const res = await request.post(`${API}/pet`, {
      data: {
        id: petId,
        name: 'Lab11-mihai',
        photoUrls: [],
        status: 'available',
      },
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

test('my order can be created and read back', async ({ request }) => {
  const orderId = uniqueId();

  try {
    const created = await request.post(`${API}/store/order`, {
      data: {
        id: orderId,
        petId: MY_ID,
        quantity: 2,
        shipDate: '2026-12-10T05:09:54.381Z',
        status: 'placed',
        complete: false,
      },
    });
    expect(created).toBeOK();

    const res = await request.get(`${API}/store/order/${orderId}`);
    expect(res.status()).toBe(200);
    const order = await res.json();
    expect(order.quantity).toBe(2);
    expect(order.status).toBe('placed');
  } finally {
    await request.delete(`${API}/store/order/${orderId}`);
  }
});

test('deleting the same order twice returns 404 the second time', async ({ request }) => {
  const orderId = uniqueId();

  try {
    await request.post(`${API}/store/order`, {
      data: {
        id: orderId,
        petId: MY_ID,
        quantity: 1,
        status: 'placed',
        complete: false,
      },
    });

    const first = await request.delete(`${API}/store/order/${orderId}`);
    expect(first.status()).toBe(200);

    const second = await request.delete(`${API}/store/order/${orderId}`);
    expect(second.status()).toBe(404);
    const body = await second.json();
    expect(body.message).toBe('Order Not Found');
  } finally {
    await request.delete(`${API}/store/order/${orderId}`);
  }
});

test('DOC-GAP: an order id above 10 returns 400 Invalid ID supplied', async ({ request }) => {
  const res = await request.get(`${API}/store/order/${MY_ID}`);

  expect(res.status()).toBe(400);
  const body = await res.json();
  expect(body.message).toBe('Invalid ID supplied');
});
