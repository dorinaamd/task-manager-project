import { test, expect } from '@playwright/test';

const API = 'https://petstore.swagger.io/v2';
const MY_ID = 1020072004;

test('an unknown pet returns 404', async ({ request }) => {
  const res = await request.get(`${API}/pet/987654321012`);
  expect(res.status()).toBe(404);
  const body = await res.json();
  expect(body.message).toBe('Pet not found');
});

test('my pet can be created and read back', async ({ request }) => {
  const petName = 'Lab11-Alex';
  const created = await request.post(`${API}/pet`, {
    data: { id: MY_ID, name: petName, photoUrls: [], status: 'available' },
  });
  expect(created.status()).toBe(200);

  const res = await request.get(`${API}/pet/${MY_ID}`);
  expect(res.status()).toBe(200);
  const pet = await res.json();
  expect(pet.name).toBe(petName);
  expect(pet.status).toBe('available');

  await request.delete(`${API}/pet/${MY_ID}`);
});

test('my pet is gone after delete', async ({ request }) => {
  const petId = MY_ID + 1;

  const created = await request.post(`${API}/pet`, {
    data: { id: petId, name: 'Buddy', photoUrls: [], status: 'available' },
  });
  expect(created.status()).toBe(200);

  const deleted = await request.delete(`${API}/pet/${petId}`);
  expect(deleted.status()).toBe(200);

  const res = await request.get(`${API}/pet/${petId}`);
  expect(res.status()).toBe(404);
});

test('deleting a pet twice returns 404 the second time', async ({ request }) => {
  const petId = MY_ID + 2;

  const created = await request.post(`${API}/pet`, {
    data: { id: petId, name: 'Buddy', photoUrls: [], status: 'available' },
  });
  expect(created.status()).toBe(200);

  const firstDelete = await request.delete(`${API}/pet/${petId}`);
  expect(firstDelete.status()).toBe(200);

  const secondDelete = await request.delete(`${API}/pet/${petId}`);
  expect(secondDelete.status()).toBe(404);
});

test('a deleted order cannot be found', async ({ request }) => {
  const orderId = MY_ID + 3;

  const created = await request.post(`${API}/store/order`, {
    data: { id: orderId, petId: MY_ID, quantity: 10 },
  });
  expect(created.status()).toBe(200);

  const deleted = await request.delete(`${API}/store/order/${orderId}`);
  expect(deleted.status()).toBe(200);

  const res = await request.get(`${API}/store/order/${orderId}`);
  expect(res.status()).toBe(404);
});

// Known bugs from the test-case table. test.fail() marks them as "expected to fail":
// they count as passed while the bug exists, and turn red if the API gets fixed.
test('T06 - an order id above 10 is rejected with 400', async ({ request }) => {
//   test.fail();
  const orderId = MY_ID + 4;

  const created = await request.post(`${API}/store/order`, {
    data: { id: orderId, petId: MY_ID, quantity: 10 },
  });
  expect(created.status()).toBe(200);

  const res = await request.get(`${API}/store/order/${orderId}`);
  const status = res.status();

  // clean up before the check that is expected to fail
  await request.delete(`${API}/store/order/${orderId}`);

  // docs: ids outside 1..10 "will generate exceptions" -> 400 Invalid ID supplied
  expect(status).toBe(400);
});

test('T08 - an order with negative quantity is rejected with 400', async ({ request }) => {
//   test.fail();
  const orderId = MY_ID + 5;

  const created = await request.post(`${API}/store/order`, {
    data: { id: orderId, petId: MY_ID, quantity: -5 },
  });
  const status = created.status();

  await request.delete(`${API}/store/order/${orderId}`);

  // docs: 400 Invalid Order
  expect(status).toBe(400);
});

test('DOC-GAP: T15 - a pet without the required name is rejected with 405', async ({ request }) => {
  const petId = MY_ID + 6;

  const created = await request.post(`${API}/pet`, {
    data: { id: petId },
  });
  const status = created.status();

  await request.delete(`${API}/pet/${petId}`);

  // docs: name and photoUrls are required -> 405 Invalid input
  expect(status).toBe(405);
});
