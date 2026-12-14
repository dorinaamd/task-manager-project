# Lab 11 — API testing
## 2. Test cases

| ID | Request | Input | Expected (docs) | Actual | P/F |
|---|---|---|---|---|---|
| T06 | POST /store/order | Empty body `{}` | 400 Invalid Order | 200; id: 7148263994, petId: 0, quantity: 0, complete: false | F |
| T09 | GET /store/order/{orderId} | my 10-digit ID: 7148263995 | 400 Invalid ID supplied | * blocked by Swagger UI; request not sent | * |

## 3. Отчёт об ошибке

**Название:** POST /store/order принимает пустое тело запроса.

**Запрос:** POST https://petstore.swagger.io/v2/store/order

**Отправленные данные:**
```json
{}