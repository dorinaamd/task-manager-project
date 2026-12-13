import { test, expect } from '@playwright/test';

const API = 'https://petstore.swagger.io/v2';
const MY_ID = 1847263915; // my id from Step 1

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

test('my pet is gone after delete', async ({ request }) => {
  await request.post(`${API}/pet`, {
    data: { id: MY_ID + 1, name: 'Lab11-evelina-2', photoUrls: [], status: 'available' },
  });

  const deleted = await request.delete(`${API}/pet/${MY_ID + 1}`);
  expect(deleted.status()).toBe(200);

  const res = await request.get(`${API}/pet/${MY_ID + 1}`);
  expect(res.status()).toBe(404);
});

// A: order round trip
test('my order can be created and read back', async ({ request }) => {
  const created = await request.post(`${API}/store/order`, {
    data: { id: MY_ID + 2, petId: MY_ID, quantity: 2, status: 'placed', complete: false },
  });
  expect(created.status()).toBe(200);

  const res = await request.get(`${API}/store/order/${MY_ID + 2}`);
  expect(res.status()).toBe(200);
  const order = await res.json();
  expect(order.quantity).toBe(2);
  expect(order.status).toBe('placed');

  await request.delete(`${API}/store/order/${MY_ID + 2}`);
});

// C: delete an order twice
test('deleting the same order twice returns 404 the second time', async ({ request }) => {
  await request.post(`${API}/store/order`, {
    data: { id: MY_ID + 3, petId: MY_ID, quantity: 1, status: 'placed', complete: false },
  });

  const first = await request.delete(`${API}/store/order/${MY_ID + 3}`);
  expect(first.status()).toBe(200);

  const second = await request.delete(`${API}/store/order/${MY_ID + 3}`);
  expect(second.status()).toBe(404);
  const body = await second.json();
  expect(body.message).toBe('Order Not Found');
});

// E: Swagger UI blocks this request (orderId max is 10), the code can send it.
// Docs: "For valid response try integer IDs with value >= 1 and <= 10.
// Other values will generated exceptions" -> 400 Invalid ID supplied.
test('DOC-GAP: an order id above 10 returns 400 Invalid ID supplied', async ({ request }) => {
  const res = await request.get(`${API}/store/order/${MY_ID}`);
  expect(res.status()).toBe(400);
});