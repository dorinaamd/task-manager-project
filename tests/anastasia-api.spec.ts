import { test, expect } from '@playwright/test';

const API = 'https://petstore.swagger.io/v2';

test('an unknown pet returns 404', async ({ request }) => {
  const res = await request.get(`${API}/pet/987654321012`);
  expect(res.status()).toBe(404);
  const body = await res.json();
  expect(body.message).toBe('Pet not found');
});
// ВСТАВЬТЕ СВОЙ ID СЮДА:
const MY_ID = 1251220065; 

test('my pet can be created and read back', async ({ request }) => {
  const created = await request.post(`${API}/pet`, {
    data: { id: MY_ID, name: 'Lab11-anastasia', photoUrls: [], status: 'available' },
  });
  expect(created.status()).toBe(200);

  const res = await request.get(`${API}/pet/${MY_ID}`);
  expect(res.status()).toBe(200);
  const pet = await res.json();
  expect(pet.name).toBe('Lab11-anastasia');
  expect(pet.status).toBe('available');

  await request.delete(`${API}/pet/${MY_ID}`);
});
test('my pet is gone after delete', async ({ request }) => {
  const MY_ID2 = MY_ID + 1;

  // 1. Создаем
  await request.post(`${API}/pet`, {
    data: { id: MY_ID2, name: 'Lab11-delete-test', photoUrls: [], status: 'available' },
  });

  // 2. Удаляем
  const deleteRes = await request.delete(`${API}/pet/${MY_ID2}`);
  expect(deleteRes.status()).toBe(200);

  // 3. Проверяем, что его нет
  const getRes = await request.get(`${API}/pet/${MY_ID2}`);
  expect(getRes.status()).toBe(404);
});
test('order round trip', async ({ request }) => {
  const orderId = MY_ID + 2;
  
  await request.post(`${API}/store/order`, {
    data: { id: orderId, petId: 1, quantity: 2, status: 'placed' }
  });
  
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
  expect(pets.length).toBeGreaterThan(0);
  for (const pet of pets) {
    expect(pet.status).toBe('sold');
  }
});

test('DOC-GAP: negative quantity should be rejected', async ({ request }) => {
  const res = await request.post(`${API}/store/order`, {
    data: { id: MY_ID + 3, petId: 1, quantity: -5, status: 'placed' }
  });
  expect(res.status()).toBe(400); 
});