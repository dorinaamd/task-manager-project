import { test, expect } from '@playwright/test';

// Базовый адрес API Petstore
const BASE_URL = 'https://petstore.swagger.io/v2';

test('GET /pet/{petId} returns 404 for non-existent pet', async ({ request }) => {
  // Отправляем GET запрос на несуществующего питомца (id 999999999)
  const response = await request.get(`${BASE_URL}/pet/999999999`);
  
  // Проверяем статус-код (должен быть 404 Not Found)
  expect(response.status()).toBe(404);
  
  // Проверяем, что в теле ответа есть сообщение об ошибке
  const body = await response.json();
  expect(body.message).toBe('Pet not found');
});

// 2. Баг: API сохраняет питомца без обязательного имени (name)
test('POST /pet saves a pet without required name field', async ({ request }) => {
  const response = await request.post(`${BASE_URL}/pet`, {
    data: { id: 12345, status: 'available' } // Нет поля name
  });
  // В нормальном API должно быть 400 (Bad Request), но Petstore возвращает 200
  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.name).toBeUndefined(); 
});

// 3. Баг: API принимает статус, которого нет в документации (flying)
test('POST /pet accepts invalid status enum', async ({ request }) => {
  const response = await request.post(`${BASE_URL}/pet`, {
    data: { name: 'Birdie', photoUrls: [], status: 'flying' } 
  });
  // По документации enum: available, pending, sold. Но API пропускает всё.
  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.status).toBe('flying');
});

// 4. Баг: API падает с ошибкой 500 при передаче строки в числовое поле id
test('POST /pet returns 500 on wrong data type', async ({ request }) => {
  const response = await request.post(`${BASE_URL}/pet`, {
    data: { id: 'abc', name: 'Error Pet', photoUrls: [] } 
  });
  // Должно быть 405 (Invalid input), но сервер падает с 500
  expect(response.status()).toBe(500);
});

// 5. Баг: API возвращает 404 вместо 400 для невалидного ID в URL
test('GET /pet/abc returns 404 and leaks Java stack trace', async ({ request }) => {
  const response = await request.get(`${BASE_URL}/pet/abc`);
  // Должно быть 400 (Bad Request), но API отдает 404 и палит технологию
  expect(response.status()).toBe(404);
  const body = await response.text();
  expect(body).toContain('NumberFormatException');
});

// 6. Баг: Любой пароль подходит для логина
test('GET /user/login accepts any wrong password', async ({ request }) => {
  const response = await request.get(`${BASE_URL}/user/login?username=test&password=wrongpassword123`);
  // API должен вернуть 400, но логинит с 200
  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.message).toContain('logged in user session');
});