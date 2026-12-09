import { test, expect } from '@playwright/test';

const BASE_URL = 'https://petstore.swagger.io/v2';
const MY_ID = 1150520041;

test.describe('Petstore API — Eduard Belous', () => {
  test('T01: create, read and delete pet using personal ID', async ({ request }) => {
    const petPayload = {
      id: MY_ID,
      name: 'Lab11-eduard',
      photoUrls: ['https://example.com/dog.jpg'],
      status: 'available',
    };

    // 1. Create pet
    const createRes = await request.post(`${BASE_URL}/pet`, { data: petPayload });
    expect(createRes.status()).toBe(200);
    const created = await createRes.json();
    expect(created.id).toBe(MY_ID);
    expect(created.name).toBe('Lab11-eduard');

    // 2. Get pet by ID
    const getRes = await request.get(`${BASE_URL}/pet/${MY_ID}`);
    expect(getRes.status()).toBe(200);
    const fetched = await getRes.json();
    expect(fetched.name).toBe('Lab11-eduard');
    expect(fetched.status).toBe('available');

    // 3. Cleanup: delete pet and verify 404
    const deleteRes = await request.delete(`${BASE_URL}/pet/${MY_ID}`);
    expect(deleteRes.status()).toBe(200);

    const afterDeleteRes = await request.get(`${BASE_URL}/pet/${MY_ID}`);
    expect(afterDeleteRes.status()).toBe(404);
  });

  test('T02: create and get valid store order', async ({ request }) => {
    const orderId = 1150520042;
    const orderPayload = {
      id: orderId,
      petId: MY_ID,
      quantity: 2,
      shipDate: '2026-12-09T12:00:00.000Z',
      status: 'placed',
      complete: true,
    };

    const createRes = await request.post(`${BASE_URL}/store/order`, { data: orderPayload });
    expect(createRes.status()).toBe(200);
    const body = await createRes.json();
    expect(body.id).toBe(orderId);
    expect(body.petId).toBe(MY_ID);
    expect(body.quantity).toBe(2);
    expect(body.status).toBe('placed');

    // Cleanup
    await request.delete(`${BASE_URL}/store/order/${orderId}`);
  });

  test('T03 [Bug]: POST /store/order accepts negative quantity (expected 400 per docs)', async ({ request }) => {
    const bugOrderId = 1150520044;
    const invalidOrder = {
      id: bugOrderId,
      petId: MY_ID,
      quantity: -5,
      shipDate: '2026-12-09T12:00:00.000Z',
      status: 'placed',
      complete: true,
    };

    const res = await request.post(`${BASE_URL}/store/order`, { data: invalidOrder });

    // Cleanup before assertion so test data doesn't stay on server
    await request.delete(`${BASE_URL}/store/order/${bugOrderId}`);

    // Per API docs, invalid order should return 400, but Petstore returns 200 (documented bug)
    expect(res.status()).toBe(400);
  });
});