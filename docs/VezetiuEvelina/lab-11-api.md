# Lab 11 · API testing — Evelina Vezetiu · my id: 1847263915

## 1. The docs say
- POST /pet: required = body (name, photoUrls); status ∈ {available, pending, sold}; responses listed = 405; lock = 🔒 (petstore_auth)
- POST /store/order: types = id, petId, quantity (integers), shipDate (date-time), complete (boolean); status ∈ {placed, approved, delivered}; responses listed = 200, 400
- GET /store/order/{orderId}: valid ids = 1..10; other ids = 400, 404
- Something the docs do NOT say: The documentation does not say if quantity 0 or a negative quantity is allowed, which fields of an order are required, or that the server can answer 500.

## 2. Test cases
| ID | Request | Input | Expected (docs) | Actual | P/F |
| :--- | :--- | :--- | :--- | :--- | :--- |
| T01 | POST /store/order | my id + 2, qty 2 | 200 + same body | 200 + same body | P |
| T02 | POST /store/order | quantity -5 | 400 (Invalid Order) | 200, saved with -5 | **F** |
| T03 | POST /store/order | quantity 0 | not said in docs | 200, saved with 0 | — |
| T04 | POST /store/order | status "teleported" | 400 (Invalid Order) | 200, saved with "teleported" | **F** |
| T05 | POST /store/order | quantity "two" | 400 (Invalid Order) | 500 "something bad happened" | **F** |
| T06 | POST /store/order | shipDate "tomorrow" | 400 (Invalid Order) | 500 "something bad happened" | **F** |
| T07 | POST /store/order | empty body `{}` | 400 (Invalid Order) | 200, id 9223372036854775807 | **F** |
| T08 | DELETE /store/order/{id} | my id + 3 (1st time) | 200 | 200 | P |
| T09 | DELETE /store/order/{id} | my id + 3 (2nd time) | 404 (Order not found) | 404 "Order Not Found" | P |
| T10 | POST /pet | no name | 405 (Invalid input) | 200, saved without name | **F** |
| T11* | GET /store/order/1847263915 | my 10-digit id | 400 (Invalid ID supplied) | blocked by Swagger UI; from code: 404 | **F** |

\* Swagger UI did not send it (orderId maximum is 10).

## Questions for the team
- Is quantity 0 a valid order? The docs do not say.

## 3. Bug report

**Title:** [POST /store/order] saves the order when [status: "teleported"], a status that is not in the list

**Request:** `POST https://petstore.swagger.io/v2/store/order`

**Body sent:**
```json
{
  "id": 1847263920,
  "petId": 1847263915,
  "quantity": 1,
  "status": "teleported",
  "complete": false
}
```

**Expected:** 400 Invalid Order (docs: status ∈ {placed, approved, delivered})

**Actual:** 200 + the same body

**Proof it was saved:** `GET https://petstore.swagger.io/v2/store/order/1847263920` → 200 with `"status": "teleported"`

**Severity:** High, because a wrong status is saved and every screen that reads orders gets wrong data.

**Evidence:**
```
curl -X 'POST' 'https://petstore.swagger.io/v2/store/order' -H 'Content-Type: application/json' -d '{"id":1847263920,"petId":1847263915,"quantity":1,"status":"teleported","complete":false}'
```

## 4. Automation
- Tests: 6 · 5 passed, 1 failed (DOC-GAP).
- The red test matches: T04 / bug report.
- Trace: sent `status: "teleported"`, got `200 OK`, took ~600 ms.