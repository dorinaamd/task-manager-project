# Lab 11 · API testing — Aliona Stoianova · my id: 1121220057

## 1. The docs say
- POST /pet: required = body (name, photoUrls); status ∈ {available, pending, sold}; responses listed = 200, 405; lock = -
- POST /store/order: types = id, petId, quantity (integers), shipDate (date-time); status ∈ {placed, approved, delivered}; responses listed = 200, 400
- GET /store/order/{orderId}: valid ids = 1..10; other ids = 404, 400
- Something the docs do NOT say: The documentation does not specify the maximum length for the pet's name, nor does it say what happens if you send an empty string for the name.
## 2. Test cases
| ID | Request | Input | Expected (docs) | Actual | P/F |
| :--- | :--- | :--- | :--- | :--- | :--- |
| T01 | POST /store/order | my id, qty 2 | 200 + same body | 200 + body | P |
| T02 | POST /store/order | quantity -5 | 400 (Invalid order) | 200 | **F** |
| T03 | POST /store/order | quantity 0 | 400 (Invalid order) | 200 | **F** |
| T04 | POST /store/order | status "unknown" | 400 (Invalid status) | 200 | **F** |
| T05 | POST /store/order | shipDate "tomorrow" | 400 (Date format error) | 200 | **F** |
| T06 | POST /store/order | empty body `{}` | 400 (Validation error) | 200 | **F** |
| T07 | DELETE /store/order/1 | orderId=1 (1st time) | 200 | 200 | P |
| T08 | DELETE /store/order/1 | orderId=1 (2nd time) | 404 (Not found) | 404 | P |
| T09 | GET /store/order/1121220057 | my 10-digit id | 404 (Not found) | 404 | P |
## 3. Bug report

**Title:** [POST /store/order] accepts negative quantity when [quantity: -5]

**Request:** `POST https://petstore.swagger.io/v2/store/order`

**Body sent:**
```json
{
  "id": 1,
  "petId": 1121220057,
  "quantity": -5,
  "status": "placed"
}
## 4. Automation
- Tests: 2 passed, 1 failed (DOC-GAP).
- The red test matches: T02 / bug report.
- Trace: sent `quantity: -5`, got `200 OK`.