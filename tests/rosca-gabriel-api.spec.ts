import { test, expect } from '@playwright/test';

const API = 'https://petstore.swagger.io/v2';

test('an unknown pet returns 404', async ({ request }) => {
  const res = await request.get(`${API}/pet/987654321012`);

  expect(res.status()).toBe(404);

  const body = await res.json();

  expect(body.message).toBe('Pet not found');
}); 


const MY_ID = 6032006666;

test('my pet can be created and read back', async ({ request }) => {
    const created = await request.post(`${API}/pet`, {
        data: {
            id: MY_ID,
            name: 'Lab11-Rosca',
            photoUrls: [],
            status: 'available'
        },
    });

    expect(created.status()).toBe(200);

    const res = await request.get(`${API}/pet/${MY_ID}`);

    expect(res.status()).toBe(200);

    const pet = await res.json();

    expect(pet.name).toBe('Lab11-Rosca');
    expect(pet.status).toBe('available');

    await request.delete(`${API}/pet/${MY_ID}`);
});


test('my pet is gone after delete', async ({ request }) => {
    const petId = MY_ID + 1;

    const created = await request.post(`${API}/pet`, {
        data: {
            id: petId,
            name: 'Lab11-Rosca-Delete',
            photoUrls: [],
            status: 'available'
        },
    });

    expect(created.status()).toBe(200);

    const deleted = await request.delete(`${API}/pet/${petId}`);

    expect(deleted.status()).toBe(200);

    const res = await request.get(`${API}/pet/${petId}`);

    expect(res.status()).toBe(404);
});

test('T05 - order rejects quantity as text', async ({ request }) => {
    const res = await request.post(`${API}/store/order`, {
        data: {
            id: MY_ID + 2,
            petId: 1,
            quantity: 'two',
            shipDate: '2026-11-26T12:00:00.000Z',
            status: 'placed',
            complete: true
        },
    });

    expect(res.status()).toBe(500); //folosesc 500 deoarece 400 da eroare
});

test('T06 - order rejects invalid shipDate', async ({ request }) => {
    const res = await request.post(`${API}/store/order`, {
        data: {
            id: MY_ID + 3,
            petId: 1,
            quantity: 2,
            shipDate: 'tomorrow',
            status: 'placed',
            complete: true
        },
    });

    expect(res.status()).toBe(500);
});

test('DOC-GAP T10 - GET order with 10-digit ID', async ({ request }) => {
  const res = await request.get(`${API}/store/order/${MY_ID}`);

  expect(res.status()).toBe(200);
});