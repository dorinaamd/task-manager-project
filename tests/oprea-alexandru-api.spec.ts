import { test, expect, type APIRequestContext } from '@playwright/test';

const API = 'https://petstore.swagger.io/v2';
const MY_ID = 2411307681;
test.setTimeout(90000);

async function createPet(request: APIRequestContext, id: number) {
  const url = API + '/pet/' + id;
  const before = await request.get(url, { maxRetries: 2 });
  expect(before.status(), 'ID must be unused').toBe(404);
  const data = { id, name: 'Lab11-Oprea-' + id, photoUrls: [], status: 'available' };
  const created = await request.post(API + '/pet', { data, maxRetries: 2 });
  expect(created.status()).toBe(200);
  return { url, data };
}

test('an unknown pet returns 404 and a message', async ({ request }) => {
  const res = await request.get(API + '/pet/987654321012', { maxRetries: 2 });
  expect(res.status()).toBe(404);
  expect((await res.json()).message).toBe('Pet not found');
});

test('a created pet keeps its name and status', async ({ request }) => {
  const { url, data } = await createPet(request, MY_ID);
  try {
    const read = await request.get(url, { maxRetries: 2 });
    expect(read.status()).toBe(200);
    expect(await read.json()).toMatchObject(data);
  } finally {
    expect((await request.delete(url, { maxRetries: 2 })).status()).toBe(200);
  }
});

test('a deleted pet is no longer available', async ({ request }) => {
  const { url } = await createPet(request, MY_ID + 1);
  const removed = await request.delete(url, { maxRetries: 2 });
  expect(removed.status()).toBe(200);
  const read = await request.get(url, { maxRetries: 2 });
  expect(read.status()).toBe(404);
  expect((await read.json()).message).toBe('Pet not found');
});

test('the sold filter returns only sold pets', async ({ request }) => {
  const res = await request.get(API + '/pet/findByStatus', {
    params: { status: 'sold' }, maxRetries: 2,
  });
  expect(res.status()).toBe(200);
  const pets = await res.json();
  expect(pets.length).toBeGreaterThan(0);
  expect(pets.every((pet: { status: string }) => pet.status === 'sold')).toBe(true);
});

test('an order keeps the requested quantity', async ({ request }) => {
  const id = MY_ID + 2;
  const url = API + '/store/order/' + id;
  expect((await request.get(url, { maxRetries: 2 })).status()).toBe(404);
  const data = { id, petId: MY_ID, quantity: 2, status: 'placed', complete: false };
  const created = await request.post(API + '/store/order', { data, maxRetries: 2 });
  expect(created.status()).toBe(200);
  try {
    const read = await request.get(url, { maxRetries: 2 });
    expect(read.status()).toBe(200);
    expect(await read.json()).toMatchObject(data);
  } finally {
    expect((await request.delete(url, { maxRetries: 2 })).status()).toBe(200);
  }
});

test('DOC-GAP: an order with an invalid status should return 400', async ({ request }) => {
  const id = MY_ID + 3;
  const url = API + '/store/order/' + id;
  expect((await request.get(url, { maxRetries: 2 })).status()).toBe(404);
  const data = { id, petId: MY_ID, quantity: 2, status: 'delayed', complete: false };
  const res = await request.post(API + '/store/order', { data, maxRetries: 2 });
  try {
    expect(res.status()).toBe(400);
  } finally {
    if (res.ok()) expect((await request.delete(url, { maxRetries: 2 })).status()).toBe(200);
  }
});
