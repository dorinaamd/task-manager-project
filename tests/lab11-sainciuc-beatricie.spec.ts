import { test, expect } from '@playwright/test';

const BASE_URL = 'https://petstore.swagger.io/v2';

// TC-API-01 - Filtrarea animalelor cu statutul available
test('TC-API-01 - Status available', async ({ request }) => {
    const response = await request.get(
        `${BASE_URL}/pet/findByStatus?status=available`
    );

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(Array.isArray(body)).toBeTruthy();

    for (const pet of body) {
        expect(pet.status).toBe('available');
    }
});

// TC-API-02 - Filtrarea animalelor cu statutul sold
test('TC-API-02 - Status sold', async ({ request }) => {
    const response = await request.get(
        `${BASE_URL}/pet/findByStatus?status=sold`
    );

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(Array.isArray(body)).toBeTruthy();

    for (const pet of body) {
        expect(pet.status).toBe('sold');
    }
});

// TC-API-03 - Filtrarea animalelor cu statutul pending
test('TC-API-03 - Status pending', async ({ request }) => {
    const response = await request.get(
        `${BASE_URL}/pet/findByStatus?status=pending`
    );

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(Array.isArray(body)).toBeTruthy();

    for (const pet of body) {
        expect(pet.status).toBe('pending');
    }
});

// TC-API-04 - Transmiterea unui statut invalid
test('TC-API-04 - Status invalid', async ({ request }) => {
    const response = await request.get(
        `${BASE_URL}/pet/findByStatus?status=invalid`
    );

    expect(response.status()).toBe(400);
});

// TC-API-05 - Lipsa parametrului status
test('TC-API-05 - Parametrul status lipseste', async ({ request }) => {
    const response = await request.get(
        `${BASE_URL}/pet/findByStatus`
    );

    expect(response.status()).toBe(400);
});

// TC-API-06 - Parametrul status gol
test('TC-API-06 - Parametrul status gol', async ({ request }) => {
    const response = await request.get(
        `${BASE_URL}/pet/findByStatus?status=`
    );

    expect(response.status()).toBe(400);
});

// TC-API-07 - Filtrarea dupa doua statuturi valide
test('TC-API-07 - Status available si sold', async ({ request }) => {
    const response = await request.get(
        `${BASE_URL}/pet/findByStatus?status=available,sold`
    );

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(Array.isArray(body)).toBeTruthy();

    for (const pet of body) {
        expect(['available', 'sold']).toContain(pet.status);
    }
});

// TC-API-08 - Statut scris cu majuscule
test('TC-API-08 - Status AVAILABLE', async ({ request }) => {
    const response = await request.get(
        `${BASE_URL}/pet/findByStatus?status=AVAILABLE`
    );

    expect(response.status()).toBe(400);
});

// TC-API-09 - Statut cu spatii suplimentare
test('TC-API-09 - Status cu spatii', async ({ request }) => {
    const response = await request.get(
        `${BASE_URL}/pet/findByStatus?status=%20available%20`
    );

    expect(response.status()).toBe(400);
});

// TC-API-10 - Combinarea unui statut valid cu unul invalid
test('TC-API-10 - Status available si invalid', async ({ request }) => {
    const response = await request.get(
        `${BASE_URL}/pet/findByStatus?status=available,invalid`
    );

    expect(response.status()).toBe(400);
});