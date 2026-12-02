# Lab 11 · API testing — Xenia Todorova · my id: 1050320051

## 1. The docs say
- **POST /pet**: required = name, photoUrls; status ∈ {available, pending, sold}; responses listed = 200 (successful operation), 405 (Invalid input); lock = да (требуется api_key).
- **POST /store/order**: types = id (integer), petId (integer), quantity (integer), shipDate (date-time), status (string), complete (boolean); status ∈ {placed, approved, delivered}; responses listed = 200 (successful operation), 400 (Invalid Order).
- **GET /store/order/{orderId}**: valid ids = от 1 до 10 (согласно описанию "Valid range is 1 to 10"); other ids → 400 (Invalid ID supplied) или 404 (Order not found).
- **Something the docs do NOT say**: не указано, может ли `quantity` быть отрицательным или нулевым. Не указано, что произойдёт, если передать `shipDate` в неверном формате.

## 2. Test cases

| ID  | Request              | Input                               | Expected (docs) | Actual                    | P/F |
|-----|----------------------|-------------------------------------|-----------------|---------------------------|-----|
| T01 | POST /store/order    | my id, quantity 2, status placed    | 200 + same body | 200 + same body           | P   |
| T02 | POST /store/order    | quantity = 0                        | 200 (0 is a number) | 200 (order created)    | P   |
| T03 | POST /store/order    | status = "invalid_status"           | 400 Invalid Order | 200 (order created)     | **F** |
| T04 | POST /store/order    | quantity = "two" (text)             | 400 Bad Request | blocked by Swagger UI *   | *   |
| T05 | POST /store/order    | empty body `{}`                     | 400 Bad Request | 200 (order created)       | **F** |
| T06 | POST /pet            | pet without `name`                  | 400 Bad Request | 200 (pet created)         | **F** |
| T07 | DELETE /store/order  | first delete (id 1050320051)        | 200 OK          | 200 OK                    | P   |
| T08 | DELETE /store/order  | second delete (same id)             | 404 Not Found   | 404 Not Found             | P   |

*Примечание к T04: Swagger UI заблокировал отправку запроса из-за неверного типа данных (строка вместо числа). Проверим этот кейс через Playwright в Шаге 8.*

## Questions for the team
- Is `quantity = 0` a valid order? The docs do not explicitly forbid it.
- Why does the server accept an invalid `status` (e.g., "invalid_status") instead of returning 400?
- Why does the server allow creating a pet without the required `name` field?

## 3. Bug report

**Title:** POST /pet allows creating a pet without a required 'name' field

**Request:** POST https://petstore.swagger.io/v2/pet
## 4. Automation


- **Tests:** 6 · **passed:** 5 · **failed:** 1 (DOC-GAP: pet cannot be created without name)
- **The red test matches:** T06 / Bug report (POST /pet without `name`)
- **Trace:**
  - **Sent:** `{"id": 1050320054, "photoUrls": [], "status": "available"}` (no `name` field)
  - **Got:** `200 OK` with the same body (no `name` field)
  - **Took:** ~724 ms

**Body sent:**
```json
{
  "id": 1050320052,
  "photoUrls": ["string"],
  "status": "available"
}
Expected: 400 Bad Request (docs: "name" is required, marked with a red star)

Actual: 200 OK + the pet was created (response body returned with id 1050320052)

Proof it was saved: GET /pet/1050320052 → returned 200 with the same body (no name field)

Severity: High — allows creating invalid data in the system, which can break other clients that rely on the required field.

Evidence: the curl command from Swagger:
curl -X 'POST' \
  'https://petstore.swagger.io/v2/pet' \
  -H 'accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{
  "id": 1050320052,
  "photoUrls": ["string"],
  "status": "available"
}'


