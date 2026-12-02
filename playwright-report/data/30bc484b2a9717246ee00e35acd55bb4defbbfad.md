# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: xeniatodorova-api.spec.ts >> DOC-GAP: pet cannot be created without name
- Location: tests\xeniatodorova-api.spec.ts:70:1

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 400
Received: 200
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | const API = 'https://petstore.swagger.io/v2';
  4  | 
  5  | test('an unknown pet returns 404', async ({ request }) => {
  6  |   const res = await request.get(`${API}/pet/987654321012`);
  7  |   expect(res.status()).toBe(404);
  8  |   const body = await res.json();
  9  |   expect(body.message).toBe('Pet not found');
  10 | });
  11 | 
  12 | 
  13 | const MY_ID = 1050320051; 
  14 | 
  15 | test('my pet can be created and read back', async ({ request }) => {
  16 |   
  17 |   const created = await request.post(`${API}/pet`, {
  18 |     data: { id: MY_ID, name: 'XeniaPet', photoUrls: [], status: 'available' },
  19 |   });
  20 |   expect(created.status()).toBe(200);
  21 | 
  22 |   
  23 |   const res = await request.get(`${API}/pet/${MY_ID}`);
  24 |   expect(res.status()).toBe(200);
  25 |   const pet = await res.json();
  26 |   expect(pet.name).toBe('XeniaPet');
  27 |   expect(pet.status).toBe('available');
  28 | 
  29 |   
  30 |   const deleted = await request.delete(`${API}/pet/${MY_ID}`);
  31 |   expect(deleted.status()).toBe(200);
  32 | });
  33 | test('my pet is gone after delete', async ({ request }) => {
  34 |   const petId = MY_ID + 1; 
  35 |   const created = await request.post(`${API}/pet`, {
  36 |     data: { id: petId, name: 'DeleteMe', photoUrls: [], status: 'available' },
  37 |   });
  38 |   expect(created.status()).toBe(200);
  39 | 
  40 |   const deleted = await request.delete(`${API}/pet/${petId}`);
  41 |   expect(deleted.status()).toBe(200);
  42 | 
  43 |   const res = await request.get(`${API}/pet/${petId}`);
  44 |   expect(res.status()).toBe(404);
  45 | });
  46 | test('order round trip works', async ({ request }) => {
  47 |   const orderId = MY_ID + 2;
  48 |   const created = await request.post(`${API}/store/order`, {
  49 |     data: { id: orderId, petId: 0, quantity: 2, status: 'placed', complete: true },
  50 |   });
  51 |   expect(created.status()).toBe(200);
  52 | 
  53 |   const res = await request.get(`${API}/store/order/${orderId}`);
  54 |   expect(res.status()).toBe(200);
  55 |   const order = await res.json();
  56 |   expect(order.quantity).toBe(2);
  57 | 
  58 |   await request.delete(`${API}/store/order/${orderId}`);
  59 | });
  60 | 
  61 | test('findByStatus returns only sold pets', async ({ request }) => {
  62 |   const res = await request.get(`${API}/pet/findByStatus?status=sold`);
  63 |   expect(res.status()).toBe(200);
  64 |   const pets = await res.json();
  65 |   for (const pet of pets) {
  66 |     expect(pet.status).toBe('sold');
  67 |   }
  68 | });
  69 | 
  70 | test('DOC-GAP: pet cannot be created without name', async ({ request }) => {
  71 |   const petId = MY_ID + 3;
  72 |   const res = await request.post(`${API}/pet`, {
  73 |     data: { id: petId, photoUrls: [], status: 'available' }, 
  74 |   });
  75 |  
> 76 |   expect(res.status()).toBe(400); 
     |                        ^ Error: expect(received).toBe(expected) // Object.is equality
  77 | });
```