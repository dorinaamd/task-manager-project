
import { test, expect } from '@playwright/test';

const API = 'https://petstore.swagger.io/v2';
const MY_ID = 1738462905;

// Test 1 - Verificam un animal inexistent
test('an unknown pet returns 404', async ({ request }) => {
  const res = await request.get(`${API}/pet/987654321012`);

  expect(res.status()).toBe(404);

  const body = await res.json();
  expect(body.message).toBe('Pet not found');
});

// Test 2 - Cream un animal si verificam daca a fost salvat
test('create a pet and verify it exists', async ({ request }) => {
  const pet = {
    id: MY_ID,
    name: 'Lab11-Dina',
    photoUrls: [],
    status: 'available'
  };

  const response = await request.post(`${API}/pet`, {
    data: pet
  });

  expect(response.status()).toBe(200);

  const getResponse = await request.get(`${API}/pet/${MY_ID}`);

  expect(getResponse.status()).toBe(200);

  const body = await getResponse.json();

  expect(body.name).toBe('Lab11-Dina');
  expect(body.status).toBe('available');

  // Stergem animalul creat dupa verificare
  const deleteResponse = await request.delete(`${API}/pet/${MY_ID}`);

  expect(deleteResponse.status()).toBe(200);
});


// Test 3 - Verificam daca un animal sters nu mai exista
test('delete a pet and verify it returns 404', async ({ request }) => {
  const petId = MY_ID + 1;

  // Cream animalul
  const createResponse = await request.post(`${API}/pet`, {
    data: {
      id: petId,
      name: 'Lab11-Delete-Dina',
      photoUrls: [],
      status: 'available'
    }
  });

  expect(createResponse.status()).toBe(200);

  // Stergem animalul
  const deleteResponse = await request.delete(`${API}/pet/${petId}`);

  expect(deleteResponse.status()).toBe(200);

  // Verificam daca animalul mai exista
  const getResponse = await request.get(`${API}/pet/${petId}`);

  expect(getResponse.status()).toBe(404);
});


// Test 4 - Verificam un ID blocat de Swagger UI
test('GET order with ID greater than 10', async ({ request }) => {
  const orderId = 1738462907;

  const response = await request.get(`${API}/store/order/${orderId}`);

  console.log('Response status:', response.status());
  console.log('Response body:', await response.text());

  expect(response.status()).toBe(200);
});


// Test 5 - DOC-GAP: documentatia limiteaza orderId la 1-10
test('DOC-GAP: order ID greater than 10 should be rejected', async ({ request }) => {
  const orderId = 1738462907;

  const response = await request.get(`${API}/store/order/${orderId}`);

  console.log('DOC-GAP status:', response.status());
  console.log('DOC-GAP body:', await response.text());

  // Conform restrictiei documentate, ID-ul depaseste 10.
  // API-ul real returneaza insa 200 pentru comanda existenta.
  expect(response.status()).toBe(400);
});


// Test 6 - Verificam comenzile cu statusul sold
test('find pets by status sold', async ({ request }) => {
  const response = await request.get(`${API}/pet/findByStatus`, {
    params: {
      status: 'sold'
    }
  });

  expect(response.status()).toBe(200);

  const pets = await response.json();

  expect(Array.isArray(pets)).toBe(true);

  for (const pet of pets) {
    expect(pet.status).toBe('sold');
  }
});




