import { test, expect } from '@playwright/test';

const API = 'https://petstore.swagger.io/v2';
const MY_ID = 2611211144; // my id from Step 1

// 1. Unknown pet -> 404 (docs: "404 Pet not found")
test('an unknown pet returns 404 with message "Pet not found"', async ({ request }) => {
    const res = await request.get(`${API}/pet/987654321012`);
    expect(res.status()).toBe(404);
    const body = await res.json();
    expect(body.message).toBe('Pet not found');
});

// 2. Create, read back, clean up
test('my pet can be created and read back', async ({ request }) => {
    const created = await request.post(`${API}/pet`, {
        data: { id: MY_ID, name: 'Lab11-duca', photoUrls: [], status: 'available' },
    });
    expect(created.status()).toBe(200);
    const res = await request.get(`${API}/pet/${MY_ID}`);
    expect(res.status()).toBe(200);
    const pet = await res.json();
    expect(pet.name).toBe('Lab11-duca');
    expect(pet.status).toBe('available');
    await request.delete(`${API}/pet/${MY_ID}`);
});

// 3. Delete, then the pet is gone
test('my pet is gone after delete', async ({ request }) => {
    const id = MY_ID + 1;
    await request.post(`${API}/pet`, {
        data: { id, name: 'Lab11-gone', photoUrls: [], status: 'available' },
    });
    const del = await request.delete(`${API}/pet/${id}`);
    expect(del.status()).toBe(200);
    const res = await request.get(`${API}/pet/${id}`);
    expect(res.status()).toBe(404);
});

// 4. Order round trip (own id, cleaned up)
test('an order can be created and read back with the same quantity', async ({ request }) => {
    const id = MY_ID + 2;
    const created = await request.post(`${API}/store/order`, {
        data: { id, petId: 1, quantity: 2, status: 'placed', complete: false },
    });
    expect(created.status()).toBe(200);
    const res = await request.get(`${API}/store/order/${id}`);
    expect(res.status()).toBe(200);
    const order = await res.json();
    expect(order.quantity).toBe(2);
    await request.delete(`${API}/store/order/${id}`);
});

// 5. findByStatus: every pet in the list is sold
test('findByStatus=sold returns only sold pets', async ({ request }) => {
    const res = await request.get(`${API}/pet/findByStatus`, { params: { status: 'sold' } });
    expect(res.status()).toBe(200);
    const list = await res.json();
    expect(list.length).toBeGreaterThan(0);
    for (const p of list) expect(p.status).toBe('sold');
});

// 6. RED ON PURPOSE: asserts what the docs say, not what the API does
test('DOC-GAP: order with quantity -5 is rejected with 400 Invalid Order', async ({ request }) => {
    const id = MY_ID + 3;
    const res = await request.post(`${API}/store/order`, {
        data: { id, petId: 1, quantity: -5, status: 'placed', complete: false },
    });
    expect(res.status()).toBe(400); // docs: "400 Invalid Order"
    await request.delete(`${API}/store/order/${id}`); // clean up if it was saved
});
