import { test, expect } from '@playwright/test';

const API = 'https://petstore.swagger.io/v2';

const uniqueId = () =>
    Date.now() * 1000 + Math.floor(Math.random() * 1000);

test.use({ trace: 'retain-on-failure' });

// Test 1
test('AT01 - unknown pet returns 404', async ({ request }) => {
    const res = await request.get(`${API}/pet/${uniqueId()}`);

    expect(res.status()).toBe(404);

    const body = await res.json();
    expect(body.message).toBe('Pet not found');
});


test.describe('a pet of my own', () => {
    let petId: number;

    test.beforeEach(async ({ request }) => {
        petId = uniqueId();

        const res = await request.post(`${API}/pet`, {
            data: {
                id: petId,
                name: 'FireEagle',
                photoUrls: ['string'],
                status: 'available'
            }
        });

        await expect(res).toBeOK();
    });

    test.afterEach(async ({ request }) => {
        const res = await request.delete(`${API}/pet/${petId}`);
        expect([200, 404]).toContain(res.status());
    });

    // Test 2
    test('AT02 - can be read back with the same data', async ({ request }) => {
        const res = await request.get(`${API}/pet/${petId}`);

        expect(res.status()).toBe(200);

        const pet = await res.json();

        expect(pet.id).toBe(petId);
        expect(pet.name).toBe('FireEagle');
        expect(pet.status).toBe('available');
    });

    // Test 3
    test('AT03 - is gone after delete', async ({ request }) => {
        const del = await request.delete(`${API}/pet/${petId}`);

        expect(del.status()).toBe(200);

        const res = await request.get(`${API}/pet/${petId}`);

        expect(res.status()).toBe(404);

        const body = await res.json();
        expect(body.message).toBe('Pet not found');
    });
});


// Test 4
test('AT04 - findByStatus returns only sold pets', async ({ request }) => {
    const res = await request.get(`${API}/pet/findByStatus`, {
        params: {
            status: 'sold'
        }
    });

    expect(res.status()).toBe(200);

    const pets = await res.json();

    expect(Array.isArray(pets)).toBe(true);

    for (const pet of pets) {
        expect(pet.status).toBe('sold');
    }
});


test.describe('an order of my own', () => {
    let orderId: number;
    let petId: number;

    test.beforeEach(async ({ request }) => {
        orderId = uniqueId();
        petId = uniqueId();

        const res = await request.post(`${API}/pet`, {
            data: {
                id: petId,
                name: 'FireEagle',
                photoUrls: ['string'],
                status: 'available'
            }
        });

        await expect(res).toBeOK();
    });

    test.afterEach(async ({ request }) => {
        try {
            const order = await request.delete(
                `${API}/store/order/${orderId}`
            );

            expect([200, 404]).toContain(order.status());
        } finally {
            const pet = await request.delete(`${API}/pet/${petId}`);

            expect([200, 404]).toContain(pet.status());
        }
    });

    // Test 5
    test('AT05 - order round trip', async ({ request }) => {
        const res = await request.post(`${API}/store/order`, {
            data: {
                id: orderId,
                petId: petId,
                quantity: 2,
                shipDate: new Date().toISOString(),
                status: 'placed',
                complete: false
            }
        });

        expect(res.status()).toBe(200);

        const createdOrder = await res.json();

        expect(createdOrder.id).toBe(orderId);
        expect(createdOrder.quantity).toBe(2);

        const get = await request.get(
            `${API}/store/order/${orderId}`
        );

        expect(get.status()).toBe(200);

        const order = await get.json();

        expect(order.id).toBe(orderId);
        expect(order.petId).toBe(petId);
        expect(order.quantity).toBe(2);
        expect(order.status).toBe('placed');
        expect(order.complete).toBe(false);
    });
});


test.describe('documentation gap', () => {
    let petId: number;

    test.beforeEach(() => {
        petId = uniqueId();
    });

    test.afterEach(async ({ request }) => {
        const res = await request.delete(`${API}/pet/${petId}`);

        expect([200, 404]).toContain(res.status());
    });

    // Test 6 - T09 / BUG-05
    test('AT06 - DOC-GAP: pet without name should be rejected', async ({ request }) => {
        const res = await request.post(`${API}/pet`, {
            data: {
                id: petId,
                photoUrls: ['string'],
                status: 'available'
            }
        });

        expect(res.status()).toBe(405);
    });
});