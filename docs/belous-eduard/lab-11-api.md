# Lab 11 · API testing — Eduard Belous · my id: 1150520041
## 1. The docs say
- POST /pet: required = `name`, `photoUrls`; `status` ∈ `{available, pending, sold}`; responses listed = `405 Invalid input` (no `200` listed); lock = yes (`petstore_auth`, OAuth2)
- POST /store/order: types = `id` (`int64`), `petId` (`int64`), `quantity` (`int32`), `shipDate` (`string`/`date-time`), `status` (`string`), `complete` (`boolean`); `status` ∈ `{placed, approved, delivered}`; responses listed = `200 successful operation`, `400 Invalid Order`
- GET /store/order/{orderId}: valid ids = integer IDs `>= 1` and `<= 10`; other ids → "will generated exceptions" (responses listed: `200`, `400 Invalid ID supplied`, `404 Order not found`)
- Something the docs do NOT say: `POST /pet` does not list a `200` success response at all; `POST /store/order` lists no required fields (`*`) inside `Order` and does not specify allowed bounds for `quantity` (e.g., `0` or negative values)[cite: 7, 8, 9, 10, 11].
## 2. Test cases
|  ID |       Request     | Input | Expected (docs) | Actual | P/F |
|-----|-------------------|-------|---|---|---|
| T01 | POST /store/order | id: 1150520042, petId: 1150520041, quantity: 2, status: "placed", complete: true | 200 + order object with same fields | 200 + order saved | P |
| T02 | POST /store/order | id: 1150520043, petId: 1150520041, quantity: 0, status: "placed" | 400 Invalid Order (bounds not stated in docs) | 200 + order with quantity 0 | F |
| T03 | POST /store/order | id: 1150520044, petId: 1150520041, quantity: -5, status: "placed" | 400 Invalid Order | 200 + order with quantity -5 | F |
| T04 | POST /store/order | id: 1150520045, petId: 1150520041, quantity: 1, status: "unknown_status" | 400 Invalid Order (status not in enum) | 200 + order with status "unknown_status" | F |
| T05 | POST /store/order | id: 1150520046, petId: 1150520041, quantity: "two" | 400 Invalid Order (quantity is integer) | blocked by Swagger UI* | F* |
| T06 | POST /store/order | shipDate: "tomorrow" | 400 Invalid Order (shipDate is date-time) | blocked by Swagger UI* | F* |
| T07 | POST /store/order | {} (empty body) | 400 Invalid Order | 200 + default order created | F |
| T08 | DELETE /store/order/{orderId} | orderId: 1150520042 (twice) | First 200, second 404 Order not found | First 200, second 404 | P |
| T09 | POST /pet | id: 1150520041 (no name field) | 405 Invalid input | 200 + pet without name | F |
| T10 | GET /store/order/{orderId} | orderId: 1150520042 | 200 + order details | 200 + order details | P |

## Questions for the team
- Is `quantity: 0` or a negative number allowed in `POST /store/order`? The docs do not specify any range for `quantity`.
- Should invalid `status` values in `POST /store/order` be rejected with `400`?

## 3. Bug report
- **Title:** POST /store/order accepts negative quantity (-5) with 200 OK instead of 400 Invalid Order
- **Request:** `POST https://petstore.swagger.io/v2/store/order`
- **Body sent:**
  `{"id": 1150520044, "petId": 1150520041, "quantity": -5, "shipDate": "2026-12-07T12:00:00.000Z", "status": "placed", "complete": true}`
- **Expected:** `400 Invalid Order` (docs list `400 Invalid Order` for invalid order data in `POST /store/order`)
- **Actual:** `200` with JSON body echoing `"id": 1150520044` and `"quantity": -5`
- **Proof it was saved:** `GET https://petstore.swagger.io/v2/store/order/1150520044` returns `200` with `"quantity": -5`
- **Severity:** Medium — negative item quantity is accepted and persisted in the store instead of being rejected with `400`
- **Evidence:**
  ```bash
  curl -X 'POST' \
    '[https://petstore.swagger.io/v2/store/order](https://petstore.swagger.io/v2/store/order)' \
    -H 'accept: application/json' \
    -H 'Content-Type: application/json' \
    -d '{"id": 1150520044, "petId": 1150520041, "quantity": -5, "shipDate": "2026-12-07T12:00:00.000Z", "status": "placed", "complete": true}'