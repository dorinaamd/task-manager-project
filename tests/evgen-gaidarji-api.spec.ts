import { test, expect } from '@playwright/test';

const API = 'https://petstore.swagger.io/v2';
const MY_ID = 7319204856; // мой id из Шага 1

test('несуществующий питомец возвращает 404', async ({ request }) => {
  const res = await request.get(`${API}/pet/987654321012`);
  expect(res.status()).toBe(404);
  const body = await res.json();
  expect(body.message).toBe('Pet not found');
});

test('моего питомца можно создать и прочитать обратно', async ({ request }) => {
  const created = await request.post(`${API}/pet`, {
    data: { id: MY_ID, name: 'Лаб11-Евген', photoUrls: [], status: 'available' },
  });
  expect(created.status()).toBe(200);

  const res = await request.get(`${API}/pet/${MY_ID}`);
  expect(res.status()).toBe(200);
  const pet = await res.json();
  expect(pet.name).toBe('Лаб11-Евген');
  expect(pet.status).toBe('available');

  // Уборка: удаляем созданного питомца
  await request.delete(`${API}/pet/${MY_ID}`);
});

test('после удаления моего питомца больше нет', async ({ request }) => {
  const id = MY_ID + 1;
  const created = await request.post(`${API}/pet`, {
    data: { id, name: 'Лаб11-Евген-удаление', photoUrls: [], status: 'available' },
  });
  expect(created.status()).toBe(200);

  const deleted = await request.delete(`${API}/pet/${id}`);
  expect(deleted.status()).toBe(200);

  const res = await request.get(`${API}/pet/${id}`);
  expect(res.status()).toBe(404);
});

// A: заказ туда и обратно — создать, прочитать, проверить количество, удалить
test('заказ можно создать и прочитать с тем же количеством', async ({ request }) => {
  const id = MY_ID + 2;
  const created = await request.post(`${API}/store/order`, {
    data: { id, petId: MY_ID, quantity: 3, status: 'placed', complete: false },
  });
  expect(created.status()).toBe(200);

  const res = await request.get(`${API}/store/order/${id}`);
  expect(res.status()).toBe(200);
  const order = await res.json();
  expect(order.quantity).toBe(3);
  expect(order.status).toBe('placed');

  await request.delete(`${API}/store/order/${id}`);
});

// C: повторное удаление того же заказа — второй ответ 404 Order not found
test('повторное удаление заказа возвращает 404', async ({ request }) => {
  const id = MY_ID + 3;
  await request.post(`${API}/store/order`, {
    data: { id, petId: MY_ID, quantity: 1, status: 'placed', complete: false },
  });

  const first = await request.delete(`${API}/store/order/${id}`);
  expect(first.status()).toBe(200);

  const second = await request.delete(`${API}/store/order/${id}`);
  expect(second.status()).toBe(404);
});

// F (T05, баг-репорт): документация POST /store/order перечисляет ответ «400 Invalid Order»,
// а поле quantity объявлено как integer (int32). Текстовое количество должно отклоняться с кодом 400,
// а не ронять сервер.
test('DOC-GAP: заказ с количеством текстом отклоняется с кодом 400 Invalid Order', async ({ request }) => {
  const res = await request.post(`${API}/store/order`, {
    data: { id: MY_ID + 4, petId: MY_ID, quantity: 'два', status: 'placed' },
  });
  expect(res.status()).toBe(400);
});
