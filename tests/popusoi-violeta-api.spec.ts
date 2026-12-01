
import { test, expect } from '@playwright/test';

const API = 'https://petstore.swagger.io/v2';
const MY_ID = 1837462951;

test('API-01: animalul inexistent returnează 404', async ({ request }) => {
  const response = await request.get(`${API}/pet/987654321012`);

  expect(response.status()).toBe(404);

  const body = await response.json();
  expect(body.message).toBe('Pet not found');
});

test('API-02: crearea și citirea unui animal valid', async ({ request }) => {
  const id = MY_ID + 10;

  try {
    const created = await request.post(`${API}/pet`, {
      data: {
        id,
        name: 'Lab11-Violeta-Auto',
        photoUrls: [],
        status: 'available'
      }
    });

    expect(created.status()).toBe(200);

    const response = await request.get(`${API}/pet/${id}`);
    expect(response.status()).toBe(200);

    const pet = await response.json();
    expect(pet.name).toBe('Lab11-Violeta-Auto');
    expect(pet.status).toBe('available');
  } finally {
    await request.delete(`${API}/pet/${id}`);
  }
});

test('API-03: animalul șters returnează 404', async ({ request }) => {
  const id = MY_ID + 11;

  const created = await request.post(`${API}/pet`, {
    data: {
      id,
      name: 'Lab11-ToDelete',
      photoUrls: [],
      status: 'available'
    }
  });

  expect(created.status()).toBe(200);

  const deleted = await request.delete(`${API}/pet/${id}`);
  expect(deleted.status()).toBe(200);

  const response = await request.get(`${API}/pet/${id}`);
  expect(response.status()).toBe(404);
});

test('API-04: crearea și citirea unei comenzi valide', async ({ request }) => {
  const id = MY_ID + 12;

  try {
    const created = await request.post(`${API}/store/order`, {
      data: {
        id,
        petId: MY_ID + 10,
        quantity: 2,
        shipDate: '2026-12-05T12:00:00.000Z',
        status: 'placed',
        complete: false
      }
    });

    expect(created.status()).toBe(200);

    const order = await created.json();
    expect(order.quantity).toBe(2);
    expect(order.status).toBe('placed');

    // Testăm direct API-ul, fără restricția din Swagger UI.
    const response = await request.get(`${API}/store/order/${id}`);
    expect(response.status()).toBe(200);

    const savedOrder = await response.json();
    expect(savedOrder.id).toBe(id);
  } finally {
    await request.delete(`${API}/store/order/${id}`);
  }
});

test('API-05: căutarea animalelor cu status sold', async ({ request }) => {
  const response = await request.get(`${API}/pet/findByStatus`, {
    params: { status: 'sold' }
  });

  expect(response.status()).toBe(200);

  const pets = await response.json();
  expect(Array.isArray(pets)).toBe(true);

  for (const pet of pets) {
    expect(pet.status).toBe('sold');
  }
});

test('DOC-GAP: POST /pet trebuie să respingă lipsa câmpului name', async ({ request }) => {
  const id = MY_ID + 13;

  try {
    const response = await request.post(`${API}/pet`, {
      data: {
        id,
        photoUrls: [],
        status: 'available'
      }
    });

    // Swagger marchează name drept obligatoriu și documentează
    // 405 - Invalid input. Testul verifică această așteptare.
    expect(response.status()).toBe(405);
  } finally {
    await request.delete(`${API}/pet/${id}`);
  }
});
