# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests\duca-alexandr-api.spec.ts >> DOC-GAP: order with quantity -5 is rejected with 400 Invalid Order
- Location: tests\duca-alexandr-api.spec.ts:64:1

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
  4  | const MY_ID = 2611211144; // my id from Step 1
  5  | 
  6  | // 1. Unknown pet -> 404 (docs: "404 Pet not found")
  7  | test('an unknown pet returns 404 with message "Pet not found"', async ({ request }) => {
  8  |     const res = await request.get(`${API}/pet/987654321012`);
  9  |     expect(res.status()).toBe(404);
  10 |     const body = await res.json();
  11 |     expect(body.message).toBe('Pet not found');
  12 | });
  13 | 
  14 | // 2. Create, read back, clean up
  15 | test('my pet can be created and read back', async ({ request }) => {
  16 |     const created = await request.post(`${API}/pet`, {
  17 |         data: { id: MY_ID, name: 'Lab11-duca', photoUrls: [], status: 'available' },
  18 |     });
  19 |     expect(created.status()).toBe(200);
  20 |     const res = await request.get(`${API}/pet/${MY_ID}`);
  21 |     expect(res.status()).toBe(200);
  22 |     const pet = await res.json();
  23 |     expect(pet.name).toBe('Lab11-duca');
  24 |     expect(pet.status).toBe('available');
  25 |     await request.delete(`${API}/pet/${MY_ID}`);
  26 | });
  27 | 
  28 | // 3. Delete, then the pet is gone
  29 | test('my pet is gone after delete', async ({ request }) => {
  30 |     const id = MY_ID + 1;
  31 |     await request.post(`${API}/pet`, {
  32 |         data: { id, name: 'Lab11-gone', photoUrls: [], status: 'available' },
  33 |     });
  34 |     const del = await request.delete(`${API}/pet/${id}`);
  35 |     expect(del.status()).toBe(200);
  36 |     const res = await request.get(`${API}/pet/${id}`);
  37 |     expect(res.status()).toBe(404);
  38 | });
  39 | 
  40 | // 4. Order round trip (own id, cleaned up)
  41 | test('an order can be created and read back with the same quantity', async ({ request }) => {
  42 |     const id = MY_ID + 2;
  43 |     const created = await request.post(`${API}/store/order`, {
  44 |         data: { id, petId: 1, quantity: 2, status: 'placed', complete: false },
  45 |     });
  46 |     expect(created.status()).toBe(200);
  47 |     const res = await request.get(`${API}/store/order/${id}`);
  48 |     expect(res.status()).toBe(200);
  49 |     const order = await res.json();
  50 |     expect(order.quantity).toBe(2);
  51 |     await request.delete(`${API}/store/order/${id}`);
  52 | });
  53 | 
  54 | // 5. findByStatus: every pet in the list is sold
  55 | test('findByStatus=sold returns only sold pets', async ({ request }) => {
  56 |     const res = await request.get(`${API}/pet/findByStatus`, { params: { status: 'sold' } });
  57 |     expect(res.status()).toBe(200);
  58 |     const list = await res.json();
  59 |     expect(list.length).toBeGreaterThan(0);
  60 |     for (const p of list) expect(p.status).toBe('sold');
  61 | });
  62 | 
  63 | // 6. RED ON PURPOSE: asserts what the docs say, not what the API does
  64 | test('DOC-GAP: order with quantity -5 is rejected with 400 Invalid Order', async ({ request }) => {
  65 |     const id = MY_ID + 3;
  66 |     const res = await request.post(`${API}/store/order`, {
  67 |         data: { id, petId: 1, quantity: -5, status: 'placed', complete: false },
  68 |     });
> 69 |     expect(res.status()).toBe(400); // docs: "400 Invalid Order"
     |                          ^ Error: expect(received).toBe(expected) // Object.is equality
  70 |     await request.delete(`${API}/store/order/${id}`); // clean up if it was saved
  71 | });
  72 | 
```