import { test, expect } from '@playwright/test';

const API = 'https://petstore.swagger.io/v2';

test('an unknown pet returns 404', async ({ request }) => {
    const response = await request.get(`${API}/pet/987654321012`);

    expect(response.status()).toBe(404);

    const body = await response.json();
    expect(body.message).toBe('Pet not found');
});

test.describe('Pet lifecycle', () => {
    let petId: number;

    test.beforeEach(async ({ request }) => {
        petId = Date.now();

        const response = await request.post(`${API}/pet`, {
            data: {
                id: petId,
                name: 'Dog',
                photoUrls: ['https://example.com/dog.jpg'],
                status: 'available'
            }
        });

        expect(response.status()).toBe(200);
    });

    test.afterEach(async ({ request }) => {
        await request.delete(`${API}/pet/${petId}`);
    });

    test('created pet can be retrieved', async ({ request }) => {
        const response = await request.get(`${API}/pet/${petId}`);

        expect(response.status()).toBe(200);

        const body = await response.json();

        expect(body.id).toBe(petId);
        expect(body.name).toBe('Dog');
        expect(body.status).toBe('available');
    });

    test('deleted pet returns 404', async ({ request }) => {
        const deleted = await request.delete(`${API}/pet/${petId}`);

        expect(deleted.status()).toBe(200);

        const response = await request.get(`${API}/pet/${petId}`);

        expect(response.status()).toBe(404);
    });
});

test('valid pet creation returns 200', async ({ request }) => {
    const id = Date.now();

    try {
        const response = await request.post(`${API}/pet`, {
            data: {
                id,
                name: 'Dog',
                photoUrls: ['https://example.com/dog.jpg'],
                status: 'available'
            }
        });

        expect(response.status()).toBe(200);

        const body = await response.json();

        expect(body.id).toBe(id);

    } finally {
        await request.delete(`${API}/pet/${id}`);
    }
});

test('repeated deletion returns 404', async ({ request }) => {
    const id = Date.now();

    try {
        const created = await request.post(`${API}/pet`, {
            data: {
                id,
                name: 'Dog',
                photoUrls: ['https://example.com/dog.jpg'],
                status: 'available'
            }
        });

        expect(created.status()).toBe(200);

        const first = await request.delete(`${API}/pet/${id}`);

        expect(first.status()).toBe(200);

        const second = await request.delete(`${API}/pet/${id}`);

        expect(second.status()).toBe(404);

    } finally {
        await request.delete(`${API}/pet/${id}`);
    }
});

test('DOC-GAP: pet without name returns 405', async ({ request }) => {
    const id = Date.now();

    try {
        const response = await request.post(`${API}/pet`, {
            data: {
                id,
                photoUrls: ['https://example.com/dog.jpg'],
                status: 'available'
            }
        });

        expect(response.status()).toBe(405);

    } finally {
        await request.delete(`${API}/pet/${id}`);
    }
});