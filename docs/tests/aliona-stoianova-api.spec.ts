import { test, expect } from '@playwright/test';

const API = 'https://petstore.swagger.io/v2';
const MY_ID = 1121220057; // Ваш ID из заметок

// Тест 1: Создать, прочитать, удалить
test('my pet can be created and read back', async ({ request }) => {
  // 1. Создаем питомца
  const created = await request.post(`${API}/pet`, {
    data: { id: MY_ID, name: 'Lab11-Aliona', photoUrls: [], status: 'available' }
  });
  expect(created.status()).toBe(200);

  // 2. Читаем его обратно
  const res = await request.get(`${API}/pet/${MY_ID}`);
  expect(res.status()).toBe(200);
  const pet = await res.json();
  expect(pet.name).toBe('Lab11-Aliona');
  expect(pet.status).toBe('available');

  // 3. Убираем за собой (удаляем)
  await request.delete(`${API}/pet/${MY_ID}`);
});

// Тест 2: Проверить, что после удаления питомца нет
test('my pet is gone after delete', async ({ request }) => {
  const MY_ID_2 = MY_ID + 1; // Используем другой ID (1121220058), чтобы не пересекаться с первым тестом

  // Создаем
  await request.post(`${API}/pet`, {
    data: { id: MY_ID_2, name: 'Lab11-Aliona-2', photoUrls: [], status: 'available' }
  });
  
  // Удаляем
  await request.delete(`${API}/pet/${MY_ID_2}`);
  
  // Проверяем, что его нет (ждем 404)
  const res = await request.get(`${API}/pet/${MY_ID_2}`);
  expect(res.status()).toBe(404);
});
// Тест 3: Баг (Должен упасть)
test('DOC-GAP: POST /store/order accepts negative quantity', async ({ request }) => {
  const response = await request.post(`${API}/store/order`, {
    data: { 
      id: MY_ID, 
      petId: MY_ID, 
      quantity: -5, // Отрицательное количество
      status: "placed" 
    }
  });
  
  // По документации должен быть код 400, но сервер вернет 200 (баг)
  expect(response.status()).toBe(400); 
});