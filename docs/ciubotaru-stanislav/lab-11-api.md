# Lab 11 · API testing — Ciubotaru Stanislav · my id: 2412410020

## 1. The docs say
- **POST /pet:** required = `name`, `photoUrls`; status ∈ {available, pending, sold}; responses listed = only **405 Invalid input** (no 200 listed); lock 🔒 = yes (petstore_auth).
- **POST /store/order:** id, petId = integer (int64), quantity = integer (int32), shipDate = string (date-time), status ∈ {placed, approved, delivered}, complete = boolean; responses listed = 200 successful operation, 400 Invalid Order.
- **GET /store/order/{orderId}:** "For valid response try integer IDs with value >= 1 and <= 10. Other values will generated exceptions" → valid ids = 1…10; others → exception (400 Invalid ID / 404 Order not found).
- **Something the docs do NOT say:** whether quantity 0 or a negative quantity is valid; what "Invalid Order" covers; any max length for `name`; that DELETE /store/order returns 200 (only 400/404 listed).

## 2. Test cases
| ID | Request | Input | Expected (docs) | Actual | P/F |
|-----|----------------------|-------------------|-----------------|--------------|-----|
| T01 | GET /pet/{id} | my id, not created yet | 404 Pet not found | 404 `Pet not found` | P |
| T02 | POST /pet → GET | my id, name Lab11-ciubotaru | 200 + same pet read back | 200; GET 200 with same name and status | P |
| T03 | DELETE /pet → GET | my id | 200, then 404 | 200 (`message: "2412410020"`), then 404 | P |
| T04 | POST /store/order | quantity **-5** | 400 Invalid Order | **200**, saved with quantity -5 (GET returns it) | **F** |
| T05 | POST /store/order | quantity 0 | ? (docs silent) | 200, saved with quantity 0 | Question |
| T06 | POST /store/order | status `"lost"` (not in enum) | 400 Invalid Order | **200**, saved with status "lost" | **F** |
| T07 | POST /store/order | quantity `"two"` | 400 Invalid Order | **500** `something bad happened` | **F** |
| T08 | POST /store/order | shipDate `"tomorrow"` | 400 Invalid Order | **500** `something bad happened` | **F** |
| T09 | POST /store/order | `{}` | 400 Invalid Order | 200, order created with server id, petId 0, quantity 0 | **F** |
| T10 | DELETE /store/order twice | my order | 200, then 404 Order not found | 200, then 404 `Order Not Found` | P |
| T11 | POST /pet | no `name` (required) | 405 Invalid input | **200**, pet saved without a name | **F** |
| T12 | GET /store/order/{id} | my 10-digit id | exception (docs: only 1–10) | 200 with my order | **F** (doc gap) |
| T13* | GET /store/order/abc | `abc` | 400 Invalid ID supplied | *blocked by Swagger UI* ("Value must be an integer"); sent from code: **404** `java.lang.NumberFormatException` | **F** |
| T14 | POST /pet | status `"flying"` (not in enum) | 405 Invalid input | **200**, saved with status "flying" | **F** |

\* row blocked by Swagger UI — the request was sent from code instead.

## Questions for the team
- Is quantity 0 a valid order? The docs do not say.
- Should POST /pet document a 200 response? Only 405 is listed, but every valid call returns 200.
- Is GET /store/order really limited to ids 1–10, or is the description outdated?

## 3. Bug report
**Title:** POST /store/order saves an order with a negative quantity (-5) and returns 200

**Request:** `POST https://petstore.swagger.io/v2/store/order`

**Body sent:**
```json
{ "id": 2412410022, "petId": 2412410020, "quantity": -5,
  "shipDate": "2026-12-05T10:00:00.000Z", "status": "placed", "complete": false }
```
**Expected:** 400 (docs: responses for POST /store/order list "400 Invalid Order"; a negative quantity cannot be ordered).
**Actual:** 200 + body `{"id":2412410022,"petId":2412410020,"quantity":-5,"shipDate":"2026-12-05T10:00:00.000+0000","status":"placed","complete":false}`
**Proof it was saved:** `GET /store/order/2412410022` → 200, `"quantity": -5`.
**Severity:** High, because a stored order with quantity -5 breaks stock and totals (a refund disguised as an order) and nothing tells the client it was wrong.
**Evidence:**
```bash
curl -X 'POST' 'https://petstore.swagger.io/v2/store/order' \
  -H 'accept: application/json' -H 'Content-Type: application/json' \
  -d '{"id":2412410022,"petId":2412410020,"quantity":-5,"shipDate":"2026-12-05T10:00:00.000Z","status":"placed","complete":false}'
```

## 4. Automation
- File: `tests/ciubotaru-stanislav-api.spec.ts` — ids MY_ID … MY_ID + 9, every test deletes what it creates.
- Tests: 6 · expected passed 5 · failed 1 (`DOC-GAP: an order with quantity -5 is rejected with 400 Invalid Order`).
- The red test matches: T04 / bug report above.
- Trace: sent `{"id":2412410024,"petId":2412410020,"quantity":-5,...}`, got `200` + the saved order with `quantity: -5`, took ≈ 200 ms (the UI delete test in Lab 10 took 5.8 s, mostly the 5 s retry of `toHaveCount`).
