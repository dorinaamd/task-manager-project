import { test, expect, type APIRequestContext } from '@playwright/test';
import { randomInt } from 'node:crypto';

test.use({ baseURL: 'https://petstore.swagger.io/v2/', trace: 'retain-on-failure', extraHTTPHeaders: { Accept: 'application/json' } });

async function unusedPetId(request: APIRequestContext) {
  for (let attempt = 0; attempt < 10; attempt++) {
    const id = randomInt(1_000_000_000, 10_000_000_000);
    const response = await request.get(`pet/${id}`);
    if (response.status() === 404) return id;
    expect(response.status(), 'ID availability lookup must return 200 or 404').toBe(200);
  }
  throw new Error('Could not allocate an unused pet ID');
}

async function cleanupPet(request: APIRequestContext, id: number) {
  const response = await request.delete(`pet/${id}`);
  expect([200, 404], 'Cleanup must succeed or confirm absence').toContain(response.status());
  const verify = await request.get(`pet/${id}`);
  expect(verify.status(), 'Created pet must be removed').toBe(404);
  expect(await verify.json()).toMatchObject({ message: 'Pet not found' });
}

test('An unknown pet returns 404 and Pet not found', async ({ request }) => {
  const id = await unusedPetId(request);
  const response = await request.get(`pet/${id}`);
  expect(response.status()).toBe(404);
  expect(await response.json()).toMatchObject({ message: 'Pet not found' });
});

test('A created pet can be read back with its name and status', async ({ request }) => {
  const id = await unusedPetId(request);
  const pet = { id, name: `Gurau-Maxim-${id}`, photoUrls: [], status: 'available' };
  try {
    const created = await request.post('pet', { data: pet });
    // POST success status is missing from Swagger; 200 is the observed baseline.
    expect(created.status()).toBe(200);
    expect(await created.json()).toMatchObject(pet);
    const read = await request.get(`pet/${id}`);
    expect(read.status()).toBe(200);
    expect(await read.json()).toMatchObject(pet);
  } finally { await cleanupPet(request, id); }
});

test('A deleted pet is no longer returned by GET', async ({ request }) => {
  const id = await unusedPetId(request);
  const pet = { id, name: `Gurau-Maxim-delete-${id}`, photoUrls: [], status: 'pending' };
  try {
    const created = await request.post('pet', { data: pet });
    expect(created.status()).toBe(200);
    expect(await created.json()).toMatchObject(pet);
    const deleted = await request.delete(`pet/${id}`);
    expect(deleted.status()).toBe(200);
    expect(await deleted.json()).toMatchObject({ message: String(id) });
    const read = await request.get(`pet/${id}`);
    expect(read.status()).toBe(404);
    expect(await read.json()).toMatchObject({ message: 'Pet not found' });
  } finally { await cleanupPet(request, id); }
});

test('Finding available pets returns only available pets', async ({ request }) => {
  const response = await request.get('pet/findByStatus', { params: { status: 'available' } });
  expect(response.status()).toBe(200);
  const pets = await response.json();
  expect(Array.isArray(pets)).toBe(true);
  for (const pet of pets) expect(pet).toMatchObject({ status: 'available' });
});

test('Finding sold pets returns only sold pets', async ({ request }) => {
  const response = await request.get('pet/findByStatus', { params: { status: 'sold' } });
  expect(response.status()).toBe(200);
  const pets = await response.json();
  expect(Array.isArray(pets)).toBe(true);
  for (const pet of pets) expect(pet).toMatchObject({ status: 'sold' });
});

test('DOC-GAP POST pet rejects a missing required name', async ({ request }, testInfo) => {
  // Observed in API07: Pet.required contains name, but server persists a nameless pet.
  const id = await unusedPetId(request);
  const data = { id, photoUrls: [], status: 'available' };
  try {
    const started = performance.now();
    const response = await request.post('pet', { data });
    const body = await response.json();
    const durationMs = Math.round(performance.now() - started);
    const persisted = await request.get(`pet/${id}`);
    const persistenceBody = await persisted.json();
    await testInfo.attach('doc-gap-request-response', {
      body: JSON.stringify({ requestBody: data, status: response.status(), body, durationMs, persistenceStatus: persisted.status(), persistenceBody }, null, 2),
      contentType: 'application/json',
    });
    expect.soft(response.status(), 'Swagger documents 405 Invalid input').toBe(405);
    expect.soft(body, 'Invalid input must not be returned as a saved pet').not.toHaveProperty('id', id);
    expect.soft(persisted.status(), 'Rejected pet must not persist').toBe(404);
    expect.soft(persistenceBody).toMatchObject({ message: 'Pet not found' });
  } finally { await cleanupPet(request, id); }
});
