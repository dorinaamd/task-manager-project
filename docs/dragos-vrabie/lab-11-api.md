# Lab 11 · API testing · Dragoș Vrabie · my id: 1208202641

Server: https://petstore.swagger.io/v2 (Swagger Petstore 1.0.7), tested on 08.12.2026.
My id is the lab date written as MMDDYYYY (12082026) plus 41, so it has no leading zero.
When a row needed a second record I used my id + 1, then + 2, and so on. I deleted every record I made once the test was done.

## 1. The docs say

- POST /pet: required = `name`, `photoUrls`; status ∈ {available, pending, sold}; responses listed = 405 Invalid input only, there is no 200; lock = yes (petstore_auth, write:pets).
- POST /store/order: types = id int64, petId int64, quantity int32, shipDate string (date-time), status string, complete boolean; no field is required; status ∈ {placed, approved, delivered}; responses listed = 200 successful operation, 400 Invalid Order.
- GET /store/order/{orderId}: valid ids = integers 1 to 10 ("For valid response try integer IDs with value >= 1 and <= 10"); other ids → "Other values will generated exceptions"; responses listed = 200, 400 Invalid ID supplied, 404 Order not found.
- Something the docs do NOT say:
  - Which limits apply to `quantity`. Is 0 allowed? A negative number?
  - Whether `petId` has to belong to a pet that exists.
  - What "400 Invalid Order" covers.
  - What DELETE /store/order returns when it works. Only 400 and 404 are listed.
  - Why POST /store/order takes any int64 id when GET only promises to answer for ids 1 to 10.

## Warm-up with my pet (Step 3)

| # | Request | My guess | Actual |
|---|---------|----------|--------|
| W1 | GET /pet/1208202641 (not created yet) | 404 | 404 `{"code":1,"type":"error","message":"Pet not found"}` |
| W2 | POST /pet `{id: 1208202641, name: "Lab11-dragos", photoUrls: [], status: "available"}` | 200 | 200, the same body plus `"tags":[]` |
| W3 | GET /pet/1208202641 | 200 + same pet | 200, name "Lab11-dragos", status "available" |
| W4 | DELETE /pet/1208202641 | 200 | 200 `{"code":200,"type":"unknown","message":"1208202641"}` |
| W5 | GET /pet/1208202641 | 404 | 404 "Pet not found" |

## 2. Test cases

I wrote "Expected" from the docs before sending each request. ★ marks a request that Swagger UI refused to send ("Please correct the following validation errors"). For those rows the actual result comes from curl or Playwright.

| ID | Request | Input | Expected (docs) | Actual | P/F |
|-----|---------|-------|-----------------|--------|-----|
| T01 | POST /store/order, then GET it | my id, petId = my id, qty 2, status placed | 200 + same body; GET returns the same order | 200 + same body; GET 200, same order | P |
| T02 ★ | GET /store/order/{orderId} | my 10-digit id 1208202641 | 400 Invalid ID supplied (only ids 1 to 10 are valid, "other values will generated exceptions") | blocked by Swagger UI: "Value must be less than or equal to 10". From code: 200 + my order | F |
| T03 | POST /store/order | quantity 0 | not stated in the docs → question | 200, order saved with quantity 0 | ? |
| T04 | POST /store/order, then GET it | quantity -5 | 400 Invalid Order | 200; GET returns the order with quantity -5 | F |
| T05 | POST /store/order, then GET it | status "shipped" | 400 Invalid Order (status ∈ {placed, approved, delivered}) | 200; GET returns status "shipped" | F |
| T06 ★ | POST /store/order | quantity "two" | 400 Invalid Order (quantity is int32) | blocked by Swagger UI: "Value must be an integer". From code: 500 `{"code":500,"type":"unknown","message":"something bad happened"}` | F |
| T07 ★ | POST /store/order | shipDate "tomorrow" | 400 Invalid Order (shipDate is date-time) | blocked by Swagger UI: "Value must be a DateTime". From code: 500 "something bad happened" | F |
| T08 | POST /store/order | empty body `{}` | 200 (the Order model has no required fields) | 200, order saved with a server id (1796716841603), petId 0, quantity 0 | P |
| T09a | DELETE /store/order/{my id} | existing order | a success code (the docs list none, only 400 and 404) | 200 `{"code":200,"type":"unknown","message":"1208202641"}` | P |
| T09b | DELETE /store/order/{my id} again | already deleted | 404 Order not found | 404 `{"code":404,"type":"unknown","message":"Order Not Found"}` | P |
| T10 | POST /pet, then GET it | no `name` field | 405 Invalid input (`name` is required) | 200; GET returns a pet with no name | F |
| T11 | POST /pet, then GET it | status "lost" | 405 Invalid input (status ∈ {available, pending, sold}) | 200; GET returns status "lost" | F |
| T12 | POST /store/order | quantity 2147483648 (int32 max + 1) | 400 Invalid Order | 500 "something bad happened" (sent from code) | F |
| T13 ★ | GET /store/order/0 | id 0 | 400 Invalid ID supplied (minimum 1) | blocked by Swagger UI: "Value must be greater than or equal to 1". From code: 404 "Order not found" | F |
| T14 ★ | GET /store/order/abc | id "abc" | 400 Invalid ID supplied | blocked by Swagger UI: "Value must be an integer". From code: 404 with message `java.lang.NumberFormatException: For input string: "abc"` | F |

Summary: 15 rows · 5 P · 9 F · 1 question · 5 starred.

## Questions for the team

- Is quantity 0 a valid order? The docs do not say (T03).
- Does `petId` have to point to a pet that exists? An empty body `{}` made an order for petId 0 (T08).
- Which ids can GET /store/order/{orderId} read? POST saves any int64 id, but the docs only promise an answer for 1 to 10 (T02).
- What code should DELETE /store/order and POST /pet return when they work? The docs list no 2xx for either.

## 3. Bug report

Title: POST /store/order saves an order with status "shipped", which is not an allowed status

Request: `POST https://petstore.swagger.io/v2/store/order`

Body sent:
```json
{"id": 1208202644, "petId": 1208202641, "quantity": 2, "shipDate": "2026-12-10T10:00:00.000Z", "status": "shipped", "complete": false}
```

Expected: 400 Invalid Order. The docs define Order.status as `enum: ["placed", "approved", "delivered"]` ("Order Status") and list `400 Invalid Order` for this endpoint.

Actual: 200, with the same body sent back:
`{"id":1208202644,"petId":1208202641,"quantity":2,"shipDate":"2026-12-10T10:00:00.000+0000","status":"shipped","complete":false}`

Proof it was saved: `GET https://petstore.swagger.io/v2/store/order/1208202644` → 200, `"status":"shipped"`.

Severity: Major. The server keeps an order with a status its own docs do not allow, and the POST gives no error. A client that only knows the three documented statuses will not know what to do with this order. Pets have the same problem (T11, status "lost").

Evidence: the curl from Swagger UI. Swagger sends this one without a validation error.
```bash
curl -X 'POST' \
  'https://petstore.swagger.io/v2/store/order' \
  -H 'accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{"id": 1208202644, "petId": 1208202641, "quantity": 2, "shipDate": "2026-12-10T10:00:00.000Z", "status": "shipped", "complete": false}'
```
To clean up after reproducing it: `curl -X DELETE 'https://petstore.swagger.io/v2/store/order/1208202644'`.

## 4. Automation

File: `tests/dragos-vrabie-api.spec.ts`

| Test | From | Result |
|------|------|--------|
| an unknown pet returns 404 | Step 6 | Pass |
| a pet of my own › can be read back with the same data | Step 7 | Pass |
| a pet of my own › is gone after delete | Step 7 (written by me) | Pass |
| an order of my own › can be read back with the same quantity and status | option A, T01 | Pass |
| an order of my own › a second delete returns 404 Order Not Found | option C, T09a and T09b | Pass |
| DOC-GAP: an order with quantity "two" returns 400 Invalid Order | option E, T06 ★ | FAIL (Expected 400, Received 500) |

- Tests: 6 · passed 5 · failed 1 (DOC-GAP: an order with quantity "two" returns 400 Invalid Order).
- I broke each passing test once on purpose (wrong code, wrong message, wrong name, wrong quantity, 200 for the second delete). Each went red, and green again after I undid the change.
- Each test that creates data uses `uniqueId()` and deletes what it made. The pet and order groups do it in `afterEach`; the DOC-GAP test deletes right after its request.
- The red test matches T06, a starred row. The bug report is T05, another F row, picked because Swagger UI can send it.
- Trace: sent `POST /v2/store/order` with body `{"id":1796723668865355,"petId":1796723668865355,"quantity":"two","status":"placed"}`, got `500 Server Error` with `{"code":500,"type":"unknown","message":"something bad happened"}`, took 748 ms. The cleanup DELETE after it got 404 "Order Not Found", so nothing was saved.
- Compared with Lab 10: this one API request took 748 ms, while the whole Lab 10 UI test "a new task appears in the list" took 262 ms. Daybreak runs on localhost, so most of the 748 ms here is the trip to petstore.swagger.io and back.
