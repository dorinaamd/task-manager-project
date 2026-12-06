import { test, expect } from '@playwright/test';

const API = 'https://petstore.swagger.io/v2';
const MY_ID = 1150320057;

// T01: Verify that requesting a non-existent pet returns a 404 error
test('an unknown pet returns 404', async ({ request }) => {
  const res = await request.get(`${API}/pet/987654321012`);
  expect(res.status()).toBe(404);
  
  const body = await res.json();
  expect(body.message).toBe('Pet not found');
});

// T02: Verify POST creates a pet and GET reads the exact same data back
test('my pet can be created and read back', async ({ request }) => {
  const created = await request.post(`${API}/pet`, {
    data: { 
      id: MY_ID, 
      name: 'Lab11-ercnasli', 
      photoUrls: [], 
      status: 'available' 
    },
  });
  expect(created.status()).toBe(200);

  const res = await request.get(`${API}/pet/${MY_ID}`);
  expect(res.status()).toBe(200);
  
  const pet = await res.json();
  expect(pet.name).toBe('Lab11-ercnasli');
  expect(pet.status).toBe('available');

  // Clean up: delete the created pet to avoid polluting the shared database
  await request.delete(`${API}/pet/${MY_ID}`);
});

// T03: Verify the pet is actually gone after deletion (should return 404)
test('my pet is gone after delete', async ({ request }) => {
  // Create a separate pet just for this test to avoid parallel execution conflicts
  const deleteId = MY_ID + 2;
  
  await request.post(`${API}/pet`, {
    data: { id: deleteId, name: 'Lab11-ercnasli-delete', photoUrls: [], status: 'available' }
  });
  
  // Delete it
  await request.delete(`${API}/pet/${deleteId}`);
  
  // Verify it is gone
  const res = await request.get(`${API}/pet/${deleteId}`);
  expect(res.status()).toBe(404);
});

// T04 (DOC-GAP): The API incorrectly allows negative quantity (Bug report)
test('DOC-GAP: negative quantity should return 400', async ({ request }) => {
  const res = await request.post(`${API}/store/order`, {
    data: {
      id: MY_ID + 1,
      petId: 0,
      quantity: -5,
      shipDate: "2026-12-06T14:30:57.700Z",
      status: "placed",
      complete: true
    }
  });
  
  // The docs imply negative quantity should fail. We expect 400.
  // However, the API currently returns 200, so this test will fail intentionally (Red test).
  expect(res.status()).toBe(400); 
});