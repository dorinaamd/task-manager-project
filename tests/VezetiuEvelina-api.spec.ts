import { test, expect } from '@playwright/test';

const API = 'https://petstore.swagger.io/v2';

const MY_ID = 1847263915; // your id from Step 1

test('an unknown pet returns 404', async ({ request }) => {
  const res = await request.get(`${API}/pet/987654321012`);
  expect(res.status()).toBe(404);
  const body = await res.json();
  expect(body.message).toBe('Pet not found');
});

test('my pet can be created and read back', async ({ request }) => {
  const created = await request.post(`${API}/pet`, {
    data: { id: MY_ID, name: 'Lab11-evelina', photoUrls: [], status: 'available' },
  });
  expect(created.status()).toBe(200);

  const res = await request.get(`${API}/pet/${MY_ID}`);
  expect(res.status()).toBe(200);
  const pet = await res.json();
  expect(pet.name).toBe('Lab11-evelina');
  expect(pet.status).toBe('available');

  await request.delete(`${API}/pet/${MY_ID}`);
});

// Step 7, my own: POST a pet, DELETE it (200), GET it (404).
test('my pet is gone after delete', async ({ request }) => {
  const petId = MY_ID + 1;
  const created = await request.post(`${API}/pet`, {
    data: { id: petId, name: 'Lab11-evelina-delete', photoUrls: [], status: 'pending' },
  });
  expect(created).toBeOK();

  const removed = await request.delete(`${API}/pet/${petId}`);
  expect(removed.status()).toBe(200);

  const afterDelete = await request.get(`${API}/pet/${petId}`);
  expect(afterDelete.status()).toBe(404);
  const body = await afterDelete.json();
  expect(body.message).toBe('Pet not found');
});

// B: findByStatus with sold returns only sold pets.
test('every pet found by status sold is sold', async ({ request }) => {
  const res = await request.get(`${API}/pet/findByStatus`, {
    params: { status: 'sold' },
  });
  expect(res.status()).toBe(200);

  const pets = await res.json();
  expect(pets.length).toBeGreaterThan(0);
  for (const pet of pets) {
    expect(pet.status).toBe('sold');
  }
});

// C: the second delete of the same order says it is not there any more.
test('a second delete of the same order returns 404 Order Not Found', async ({ request }) => {
  const orderId = MY_ID + 3;
  await request.post(`${API}/store/order`, {
    data: { id: orderId, petId: MY_ID, quantity: 1, status: 'approved', complete: false },
  });

  const firstDelete = await request.delete(`${API}/store/order/${orderId}`);
  expect(firstDelete.status()).toBe(200);

  const secondDelete = await request.delete(`${API}/store/order/${orderId}`);
  expect(secondDelete.status()).toBe(404);
  expect((await secondDelete.json()).message).toBe('Order Not Found');
});

// F: bug report T04. Docs: status is one of placed, approved, delivered;
// "400 Invalid Order" is listed. The API saves the order with 200.
test('DOC-GAP: an order with an unknown status is rejected with 400', async ({ request }) => {
  const orderId = MY_ID + 5;
  const res = await request.post(`${API}/store/order`, {
    data: { id: orderId, petId: MY_ID, quantity: 1, status: 'teleported', complete: false },
  });
  const status = res.status();

  await request.delete(`${API}/store/order/${orderId}`);

  expect(status).toBe(400);
});