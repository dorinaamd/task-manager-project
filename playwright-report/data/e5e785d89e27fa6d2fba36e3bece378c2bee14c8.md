# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: rosca-gabriel-api.spec.ts >> DOC-GAP T10 - GET order with 10-digit ID
- Location: tests\rosca-gabriel-api.spec.ts:96:1

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 404
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test';
  2   | 
  3   | const API = 'https://petstore.swagger.io/v2';
  4   | 
  5   | test('an unknown pet returns 404', async ({ request }) => {
  6   |   const res = await request.get(`${API}/pet/987654321012`);
  7   | 
  8   |   expect(res.status()).toBe(404);
  9   | 
  10  |   const body = await res.json();
  11  | 
  12  |   expect(body.message).toBe('Pet not found');
  13  | }); 
  14  | 
  15  | 
  16  | const MY_ID = 6032006666;
  17  | 
  18  | test('my pet can be created and read back', async ({ request }) => {
  19  |     const created = await request.post(`${API}/pet`, {
  20  |         data: {
  21  |             id: MY_ID,
  22  |             name: 'Lab11-Rosca',
  23  |             photoUrls: [],
  24  |             status: 'available'
  25  |         },
  26  |     });
  27  | 
  28  |     expect(created.status()).toBe(200);
  29  | 
  30  |     const res = await request.get(`${API}/pet/${MY_ID}`);
  31  | 
  32  |     expect(res.status()).toBe(200);
  33  | 
  34  |     const pet = await res.json();
  35  | 
  36  |     expect(pet.name).toBe('Lab11-Rosca');
  37  |     expect(pet.status).toBe('available');
  38  | 
  39  |     await request.delete(`${API}/pet/${MY_ID}`);
  40  | });
  41  | 
  42  | 
  43  | test('my pet is gone after delete', async ({ request }) => {
  44  |     const petId = MY_ID + 1;
  45  | 
  46  |     const created = await request.post(`${API}/pet`, {
  47  |         data: {
  48  |             id: petId,
  49  |             name: 'Lab11-Rosca-Delete',
  50  |             photoUrls: [],
  51  |             status: 'available'
  52  |         },
  53  |     });
  54  | 
  55  |     expect(created.status()).toBe(200);
  56  | 
  57  |     const deleted = await request.delete(`${API}/pet/${petId}`);
  58  | 
  59  |     expect(deleted.status()).toBe(200);
  60  | 
  61  |     const res = await request.get(`${API}/pet/${petId}`);
  62  | 
  63  |     expect(res.status()).toBe(404);
  64  | });
  65  | 
  66  | test('T05 - order rejects quantity as text', async ({ request }) => {
  67  |     const res = await request.post(`${API}/store/order`, {
  68  |         data: {
  69  |             id: MY_ID + 2,
  70  |             petId: 1,
  71  |             quantity: 'two',
  72  |             shipDate: '2026-11-26T12:00:00.000Z',
  73  |             status: 'placed',
  74  |             complete: true
  75  |         },
  76  |     });
  77  | 
  78  |     expect(res.status()).toBe(500); //folosesc 500 deoarece 400 da eroare
  79  | });
  80  | 
  81  | test('T06 - order rejects invalid shipDate', async ({ request }) => {
  82  |     const res = await request.post(`${API}/store/order`, {
  83  |         data: {
  84  |             id: MY_ID + 3,
  85  |             petId: 1,
  86  |             quantity: 2,
  87  |             shipDate: 'tomorrow',
  88  |             status: 'placed',
  89  |             complete: true
  90  |         },
  91  |     });
  92  | 
  93  |     expect(res.status()).toBe(500);
  94  | });
  95  | 
  96  | test('DOC-GAP T10 - GET order with 10-digit ID', async ({ request }) => {
  97  |   const res = await request.get(`${API}/store/order/${MY_ID}`);
  98  | 
> 99  |   expect(res.status()).toBe(200);
      |                        ^ Error: expect(received).toBe(expected) // Object.is equality
  100 | });
```