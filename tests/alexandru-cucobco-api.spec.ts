import { test, expect } from '@playwright/test';

const API = 'https://petstore.swagger.io/v2';
const MY_ID = 1140920038; // 10-digit unique ID for Alexandru Cucobco (Step 1)

test('an unknown pet returns 404', async ({ request }) => {
  const res = await request.get(`${API}/pet/${MY_ID + 99}`);
  expect(res.status()).toBe(404);
  const body = await res.json();
  expect(body.message).toBe('Pet not found');
});

test('my pet can be created, updated, and read back', async ({ request }) => {
  try {
    const created = await request.post(`${API}/pet`, {
      data: {
        id: MY_ID,
        name: 'Lab11-alexandru',
        photoUrls: ['https://example.com/rex.jpg'],
        status: 'available',
      },
    });
    expect(created.status()).toBe(200);

    const getCreated = await request.get(`${API}/pet/${MY_ID}`);
    expect(getCreated.status()).toBe(200);
    const pet = await getCreated.json();
    expect(pet.id).toBe(MY_ID);
    expect(pet.name).toBe('Lab11-alexandru');
    expect(pet.status).toBe('available');

    const updated = await request.put(`${API}/pet`, {
      data: {
        id: MY_ID,
        name: 'Lab11-alexandru-updated',
        photoUrls: ['https://example.com/rex.jpg'],
        status: 'pending',
      },
    });
    expect(updated.status()).toBe(200);

    const getUpdated = await request.get(`${API}/pet/${MY_ID}`);
    expect(getUpdated.status()).toBe(200);
    const updatedPet = await getUpdated.json();
    expect(updatedPet.name).toBe('Lab11-alexandru-updated');
    expect(updatedPet.status).toBe('pending');
  } finally {
    await request.delete(`${API}/pet/${MY_ID}`);
  }
});

test('my pet is gone after delete', async ({ request }) => {
  const petId = MY_ID + 1;
  const created = await request.post(`${API}/pet`, {
    data: { id: petId, name: 'Lab11-alexandru-delete', photoUrls: [], status: 'available' },
  });
  expect(created.status()).toBe(200);

  const del = await request.delete(`${API}/pet/${petId}`);
  expect(del.status()).toBe(200);

  const res = await request.get(`${API}/pet/${petId}`);
  expect(res.status()).toBe(404);
  const body = await res.json();
  expect(body.message).toBe('Pet not found');
});

test('order round trip creates, reads back quantity, and second delete returns 404', async ({ request }) => {
  const orderId = MY_ID + 2;
  try {
    const created = await request.post(`${API}/store/order`, {
      data: {
        id: orderId,
        petId: MY_ID,
        quantity: 3,
        shipDate: '2026-12-01T12:00:00.000Z',
        status: 'placed',
        complete: false,
      },
    });
    expect(created.status()).toBe(200);

    const res = await request.get(`${API}/store/order/${orderId}`);
    expect(res.status()).toBe(200);
    const order = await res.json();
    expect(order.id).toBe(orderId);
    expect(order.quantity).toBe(3);
    expect(order.status).toBe('placed');
    expect(order.complete).toBe(false);

    const firstDelete = await request.delete(`${API}/store/order/${orderId}`);
    expect(firstDelete.status()).toBe(200);

    const secondDelete = await request.delete(`${API}/store/order/${orderId}`);
    expect(secondDelete.status()).toBe(404);
  } finally {
    await request.delete(`${API}/store/order/${orderId}`);
  }
});

test('findByStatus sold returns a list where every pet is sold', async ({ request }) => {
  const soldPetId = MY_ID + 3;
  try {
    const seeded = await request.post(`${API}/pet`, {
      data: { id: soldPetId, name: 'Lab11-alexandru-sold', photoUrls: [], status: 'sold' },
    });
    expect(seeded.status()).toBe(200);

    const res = await request.get(`${API}/pet/findByStatus`, {
      params: { status: 'sold' },
    });
    expect(res.status()).toBe(200);

    const pets = await res.json();
    expect(Array.isArray(pets)).toBe(true);
    expect(pets.length).toBeGreaterThan(0);
    for (const pet of pets) {
      expect(pet.status).toBe('sold');
    }
  } finally {
    await request.delete(`${API}/pet/${soldPetId}`);
  }
});

test('DOC-GAP an order with an undocumented status value is rejected with 400', async ({ request }) => {
  const orderId = MY_ID + 4;
  const res = await request.post(`${API}/store/order`, {
    data: {
      id: orderId,
      petId: MY_ID,
      quantity: 1,
      status: 'cancelled',
      complete: false,
    },
  });
  try {
    expect(res.status()).toBe(400);
  } finally {
    await request.delete(`${API}/store/order/${orderId}`);
  }
});
