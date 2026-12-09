# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: VezetiuEvelina-api.spec.ts >> DOC-GAP: an order id above 10 returns 400 Invalid ID supplied
- Location: tests\VezetiuEvelina-api.spec.ts:74:1

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 400
Received: 404
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | const API = 'https://petstore.swagger.io/v2';
  4  | const MY_ID = 1847263915; // my id from Step 1
  5  | 
  6  | test('an unknown pet returns 404', async ({ request }) => {
  7  |   const res = await request.get(`${API}/pet/987654321012`);
  8  |   expect(res.status()).toBe(404);
  9  |   const body = await res.json();
  10 |   expect(body.message).toBe('Pet not found');
  11 | });
  12 | 
  13 | test('my pet can be created and read back', async ({ request }) => {
  14 |   const created = await request.post(`${API}/pet`, {
  15 |     data: { id: MY_ID, name: 'Lab11-evelina', photoUrls: [], status: 'available' },
  16 |   });
  17 |   expect(created.status()).toBe(200);
  18 | 
  19 |   const res = await request.get(`${API}/pet/${MY_ID}`);
  20 |   expect(res.status()).toBe(200);
  21 |   const pet = await res.json();
  22 |   expect(pet.name).toBe('Lab11-evelina');
  23 |   expect(pet.status).toBe('available');
  24 | 
  25 |   await request.delete(`${API}/pet/${MY_ID}`);
  26 | });
  27 | 
  28 | test('my pet is gone after delete', async ({ request }) => {
  29 |   await request.post(`${API}/pet`, {
  30 |     data: { id: MY_ID + 1, name: 'Lab11-evelina-2', photoUrls: [], status: 'available' },
  31 |   });
  32 | 
  33 |   const deleted = await request.delete(`${API}/pet/${MY_ID + 1}`);
  34 |   expect(deleted.status()).toBe(200);
  35 | 
  36 |   const res = await request.get(`${API}/pet/${MY_ID + 1}`);
  37 |   expect(res.status()).toBe(404);
  38 | });
  39 | 
  40 | // A: order round trip
  41 | test('my order can be created and read back', async ({ request }) => {
  42 |   const created = await request.post(`${API}/store/order`, {
  43 |     data: { id: MY_ID + 2, petId: MY_ID, quantity: 2, status: 'placed', complete: false },
  44 |   });
  45 |   expect(created.status()).toBe(200);
  46 | 
  47 |   const res = await request.get(`${API}/store/order/${MY_ID + 2}`);
  48 |   expect(res.status()).toBe(200);
  49 |   const order = await res.json();
  50 |   expect(order.quantity).toBe(2);
  51 |   expect(order.status).toBe('placed');
  52 | 
  53 |   await request.delete(`${API}/store/order/${MY_ID + 2}`);
  54 | });
  55 | 
  56 | // C: delete an order twice
  57 | test('deleting the same order twice returns 404 the second time', async ({ request }) => {
  58 |   await request.post(`${API}/store/order`, {
  59 |     data: { id: MY_ID + 3, petId: MY_ID, quantity: 1, status: 'placed', complete: false },
  60 |   });
  61 | 
  62 |   const first = await request.delete(`${API}/store/order/${MY_ID + 3}`);
  63 |   expect(first.status()).toBe(200);
  64 | 
  65 |   const second = await request.delete(`${API}/store/order/${MY_ID + 3}`);
  66 |   expect(second.status()).toBe(404);
  67 |   const body = await second.json();
  68 |   expect(body.message).toBe('Order Not Found');
  69 | });
  70 | 
  71 | // E: Swagger UI blocks this request (orderId max is 10), the code can send it.
  72 | // Docs: "For valid response try integer IDs with value >= 1 and <= 10.
  73 | // Other values will generated exceptions" -> 400 Invalid ID supplied.
  74 | test('DOC-GAP: an order id above 10 returns 400 Invalid ID supplied', async ({ request }) => {
  75 |   const res = await request.get(`${API}/store/order/${MY_ID}`);
> 76 |   expect(res.status()).toBe(400);
     |                        ^ Error: expect(received).toBe(expected) // Object.is equality
  77 | });
```