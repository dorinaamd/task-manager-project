import { test, expect } from '@playwright/test';

const API = 'https://petstore.swagger.io/v2';

test('an unknown pet returns 404', async ({ request }) => {
  const res = await request.get(`${API}/pet/987654321012`);
  expect(res.status()).toBe(404);
  const body = await res.json();
  expect(body.message).toBe('Pet not found');
});


const MY_ID = 1050320051; 

test('my pet can be created and read back', async ({ request }) => {
  
  const created = await request.post(`${API}/pet`, {
    data: { id: MY_ID, name: 'XeniaPet', photoUrls: [], status: 'available' },
  });
  expect(created.status()).toBe(200);

  
  const res = await request.get(`${API}/pet/${MY_ID}`);
  expect(res.status()).toBe(200);
  const pet = await res.json();
  expect(pet.name).toBe('XeniaPet');
  expect(pet.status).toBe('available');

  
  const deleted = await request.delete(`${API}/pet/${MY_ID}`);
  expect(deleted.status()).toBe(200);
});
test('my pet is gone after delete', async ({ request }) => {
  const petId = MY_ID + 1; 
  const created = await request.post(`${API}/pet`, {
    data: { id: petId, name: 'DeleteMe', photoUrls: [], status: 'available' },
  });
  expect(created.status()).toBe(200);

  const deleted = await request.delete(`${API}/pet/${petId}`);
  expect(deleted.status()).toBe(200);

  const res = await request.get(`${API}/pet/${petId}`);
  expect(res.status()).toBe(404);
});
test('order round trip works', async ({ request }) => {
  const orderId = MY_ID + 2;
  const created = await request.post(`${API}/store/order`, {
    data: { id: orderId, petId: 0, quantity: 2, status: 'placed', complete: true },
  });
  expect(created.status()).toBe(200);

  const res = await request.get(`${API}/store/order/${orderId}`);
  expect(res.status()).toBe(200);
  const order = await res.json();
  expect(order.quantity).toBe(2);

  await request.delete(`${API}/store/order/${orderId}`);
});

test('findByStatus returns only sold pets', async ({ request }) => {
  const res = await request.get(`${API}/pet/findByStatus?status=sold`);
  expect(res.status()).toBe(200);
  const pets = await res.json();
  for (const pet of pets) {
    expect(pet.status).toBe('sold');
  }
});

test('DOC-GAP: pet cannot be created without name', async ({ request }) => {
  const petId = MY_ID + 3;
  const res = await request.post(`${API}/pet`, {
    data: { id: petId, photoUrls: [], status: 'available' }, 
  });
 
  expect(res.status()).toBe(400); 
});