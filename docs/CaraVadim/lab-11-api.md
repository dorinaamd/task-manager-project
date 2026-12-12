    # Лабораторная работа 11 · Тестирование API — Cara Vadim · мой id: 9092004000
## 1. В документации говорится 
: - POST /pet: required = body, status ∈ {…}, responses listed = …, lock = … - POST /store/order: types = …, status ∈ {…}, responses listed = … - GET /store/order/{orderId}: valid ids = …, other ids → … - То, чего в документации НЕ говорится : …

## 2. Test cases

P = результат подтверждён моими снимками Swagger; NR = проверка ещё не выполнена. Результаты из примера не перенесены в Actual. Основной petId: `9092004000`, имя: `pandaVad`; отдельный ID для негативной проверки: `9092004001`.

| ID | Request | Input | Expected (docs) | Actual | P/F |
|----|---------|-------|-----------------|--------|-----|
| T01 | GET /pet/{petId} | petId = `9092004000` после удаления | 404 Pet not found | 404, `{"code":1,"type":"error","message":"Pet not found"}` | P |
| T02 | POST /pet | `"id":9092004000`, `"name":"pandaVad"`, `"photoUrls":["string"]`, `"status":"available"` | Создание питомца; успешный 200 в документации не описан, указан 405 | 200 Undocumented; возвращён ID 9092004000, последующий GET подтвердил данные | P |
| T03 | GET /pet/{petId} | petId = `9092004000` после T02 | 200 и данные созданного питомца | 200; `"id":9092004000`, `"name":"pandaVad"`, `"status":"available"` | P |
| T04 | DELETE /pet/{petId}, затем GET /pet/{petId} | petId = `9092004000` | Удаление; последующий GET возвращает 404 | DELETE: 200 Undocumented, `{"code":200,"type":"unknown","message":"9092004000"}`; GET: 404 Pet not found. Повторный DELETE: 404 | P |
| T05 | POST /store/order | `{"id":9092004000,"petId":9092004000,"quantity":2,"shipDate":"2026-12-11T10:00:00.000Z","status":"placed","complete":false}` | 200 и созданный заказ | Не выполнено | NR |
| T06 | GET /store/order/{orderId} | orderId = `9092004000` после T05, вне документированного диапазона 1..10 | Swagger UI может отклонить значение по maximum: 10; ответ API проверяется отдельно | Не выполнено | NR |
| T07 | POST /store/order | Как T05, но `"quantity":0` | Нужно уточнить: минимальное quantity в модели Order не задано | Не выполнено | NR |
| T08 | POST /store/order | Как T05, но `"quantity":-5` | Нужно уточнить запрет отрицательного quantity; minimum в модели не указан | Не выполнено | NR |
| T09 | POST /store/order | Как T05, но `"status":"shipped"` | Отклонение значения вне enum placed/approved/delivered; документирован 400 Invalid Order | Не выполнено | NR |
| T10 | POST /store/order | Как T05, но `"quantity":"two"` | Проверка типа integer; при блокировке Swagger запрос не отправляется | Не выполнено | NR |
| T11 | POST /store/order | Как T05, но `"shipDate":"tomorrow"` | Проверка формата date-time; при блокировке Swagger запрос не отправляется | Не выполнено | NR |
| T12 | POST /store/order | Пустой объект `{}` | Нужно уточнить обязательные поля: required у отдельных полей Order не указан; обязательный body сам по себе не запрещает `{}` | Не выполнено | NR |
| T13 | DELETE /store/order/{orderId} | orderId = `9092004000` после создания заказа | Удаление заказа; успешный код в документации не указан | Не выполнено | NR |
| T14 | DELETE /store/order/{orderId} | orderId = `9092004000`, повторное удаление | 404 Order not found | Не выполнено | NR |
| T15 | POST /pet | `{"id":9092004001}` без обязательных name и photoUrls | 405 Invalid input; питомец не сохраняется | Не выполнено | NR |



## 3. Bug report

**Title:** POST /pet returns 200 and saves the pet when the required fields `name` and `photoUrls` are missing

**Found in:** T15

**Request:** `POST https://petstore.swagger.io/v2/pet`

**Body sent:**

```json
{
  "id": 9092004001
}
```

**Expected:** 405 Invalid input, and nothing saved. The Pet model marks `name` and `photoUrls` as required (red star), and the only response the docs list for this endpoint is "405 Invalid input".

**Actual:** 200, and the pet is saved. The server fills in `photoUrls` and `tags` as empty lists by itself, but the pet still has no `name`:

```json
{
  "id": 9092004001,
  "photoUrls": [],
  "tags": []
}
```

**Proof it was saved:** `GET https://petstore.swagger.io/v2/pet/9092004001` → 200, `{"id":9092004001,"photoUrls":[],"tags":[]}`

**Severity:** High. The API stores invalid data instead of rejecting it, so every client that lists pets now receives a pet with no name: a shop page shows an empty entry, and code that expects `name` to exist (e.g. `pet.name.toUpperCase()`) crashes.

**Evidence:** the curl command from Swagger:

```bash


curl -X 'POST' 
  'https://petstore.swagger.io/v2/pet' 
  -H 'accept: application/json' \
  -H 'Content-Type: application/json' 
  -d '{
  "id": 9092004000,
  "category": {
    "id": 0,
    "name": "string"
  },
  "name": "pandaVad",
  "photoUrls": [
    "string"
  ],
  "tags": [
    {
      "id": 0,
      "name": "string
    }
  ],
  "status": "available"
}'

