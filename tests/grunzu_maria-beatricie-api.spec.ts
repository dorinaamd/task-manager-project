import { test, expect } from '@playwright/test';

const API = 'https://petstore.swagger.io/v2';
const MY_ID = 1808200688; 

// T03 from my table: a pet that was never created.
test('un animal inexistent returnează 404 Pet not found', async ({ request }) => {
    const res = await request.get(`${API}/pet/1808200686`);
    expect(res.status()).toBe(404);
    const body = await res.json();
    expect(body.message).toBe('Pet not found');
});

test('animalul meu se creează și se citește înapoi cu aceleași date', async ({ request }) => {
    const created = await request.post(`${API}/pet`, {
        data: { id: MY_ID, name: 'Lab11-beatrice', photoUrls: [], status: 'available' },
    });
    expect(created.status()).toBe(200);

    const res = await request.get(`${API}/pet/${MY_ID}`);
    expect(res.status()).toBe(200);
    const pet = await res.json();
    expect(pet.name).toBe('Lab11-beatrice');
    expect(pet.status).toBe('available');

    await request.delete(`${API}/pet/${MY_ID}`);
});

test('după ștergere animalul meu nu mai există', async ({ request }) => {
    await request.post(`${API}/pet`, {
        data: { id: MY_ID + 1, name: 'Lab11-beatrice', photoUrls: [] },
    });

    const del = await request.delete(`${API}/pet/${MY_ID + 1}`);
    expect(del.status()).toBe(200);

    const res = await request.get(`${API}/pet/${MY_ID + 1}`);
    expect(res.status()).toBe(404);
});

// from T01: create an order, read it back, check the quantity, delete it.
test('comanda mea se citește înapoi cu aceeași cantitate', async ({ request }) => {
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

// from T08: the second delete of the same order answers 404.
test('a doua ștergere a aceleiași comenzi returnează 404', async ({ request }) => {
    await request.post(`${API}/store/order`, {
        data: { id: MY_ID + 3, petId: MY_ID, quantity: 1, status: 'placed', complete: false },
    });

    const first = await request.delete(`${API}/store/order/${MY_ID + 3}`);
    expect(first.status()).toBe(200);

    const second = await request.delete(`${API}/store/order/${MY_ID + 3}`);
    expect(second.status()).toBe(404);
});

// from T05*: Swagger UI refused to send it, the code sends it.
// The docs say quantity is an integer, so text must be rejected with 400 "Invalid Order".
test('DOC-GAP: o comandă cu quantity ca text este respinsă cu 400', async ({ request }) => {
    const res = await request.post(`${API}/store/order`, {
        data: { id: MY_ID + 4, petId: MY_ID, quantity: 'two', status: 'placed', complete: false },
    });

    // clean up in case the server saved it anyway
    await request.delete(`${API}/store/order/${MY_ID + 4}`);

    expect(res.status()).toBe(400);
});