# Lab 11 · API testing — Belenichi Iulian · my id: 1703200511

## 1. The docs say
- POST /pet: required = `name`, `photoUrls` (body is required); `status` ∈ {available, pending, sold}; responses listed = only **405 Invalid input** (no 200, no 400, no 401); lock = 🔒 yes (`petstore_auth`, write:pets / read:pets).
- POST /store/order: types = `id` int64, `petId` int64, `quantity` int32, `shipDate` string (date-time), `status` string, `complete` boolean; no required fields; `status` ∈ {placed, approved, delivered}; responses listed = **200** successful operation, **400 Invalid Order**; lock = none.
- GET /store/order/{orderId}: valid ids = integers **>= 1 and <= 10** (min 1, max 10 in the parameter); other ids → "will generate exceptions"; responses listed = 200, 400 Invalid ID supplied, 404 Order not found.
- **Something the docs do NOT say**:
  - whether `quantity` may be 0 or negative (no minimum is given);
  - what id the server assigns when the order has no `id`;
  - what the second DELETE of the same order returns (only 400/404 are listed);
  - which code a wrong type (`"two"` instead of a number) gets: 400 or 405? A 500 is never listed.

## 2. Test cases
Expected written from the docs before sending. Base URL: `https://petstore.swagger.io/v2`.

| ID  | Request                         | Input                                          | Expected (docs)                         | Actual                                                                  | P/F |
|-----|---------------------------------|------------------------------------------------|-----------------------------------------|-------------------------------------------------------------------------|-----|
| T01 | POST /store/order + GET back    | my id 1703200511, petId, qty 2, status placed  | 200 + same body; GET returns the order  | 200 + same body; GET 200, same order (shipDate as `+0000`)               | P   |
| T02 | POST /store/order               | quantity **0**                                 | 400 Invalid Order (a 0-item order)      | 200, order saved with quantity 0                                        | ?  (question) |
| T03 | POST /store/order + GET back    | quantity **-5**                                | 400 Invalid Order                       | 200, saved; GET returns `"quantity": -5`                                | F   |
| T04 | POST /store/order + GET back    | status **"shipped"** (not in enum)             | 400 Invalid Order (enum: placed, approved, delivered) | 200, saved; GET returns `"status": "shipped"`               | F   |
| T05 | POST /store/order               | quantity **"two"** (text)                      | 400 Invalid Order                       | **500** `{"code":500,"message":"something bad happened"}`               | F   |
| T06 | POST /store/order               | shipDate **"tomorrow"**                        | 400 Invalid Order (format date-time)    | **500** `{"code":500,"message":"something bad happened"}`               | F   |
| T07 | POST /store/order               | empty body `{}`                                | 400 Invalid Order, or 200 with a new id | 200, `{"id":9223372000001093027,"petId":0,"quantity":0,"complete":false}` — server invents a huge id (above 2^53, rounded in the browser) | ?  (question) |
| T08 | DELETE /store/order/{id} twice  | my order 1703200511                            | 1st: 200 · 2nd: 404 Order not found      | 1st: 200 `"message":"1703200511"` · 2nd: 404 `"Order Not Found"`        | P   |
| T09 | POST /pet + GET back            | **no `name`** (required)                       | 405 Invalid input                       | 200, pet saved without name; GET 200                                    | F   |
| T10*| GET /store/order/{orderId}      | my 10-digit id 1703200511                      | 400 Invalid ID (docs: only 1–10)        | Swagger UI: **blocked by Swagger UI** (max 10). From code: 200 + the order | F   |
| T11 | GET /pet/{petId}                | id 987654321012 (does not exist)               | 404 Pet not found                       | 404 `{"code":1,"type":"error","message":"Pet not found"}`               | P   |
| T12 | GET /pet/findByStatus           | status=sold                                    | 200, every pet has status sold          | 200, a list of pets with status sold                                    | P   |

\* T10 was blocked by Swagger UI ("Please correct the following validation errors"): the request was never sent from the docs page, only from code.

## Questions for the team
- Is quantity 0 a valid order? The docs do not say (T02).
- Should `{}` create an order? The server invents an id larger than JavaScript can store exactly, so a web client cannot reliably read it back (T07).
- The docs say only ids 1–10 work for GET /store/order/{id}, but our own large ids also work. Which one is the rule (T10)?

## 3. Bug report
**Title:** POST /store/order saves an order with a status that is not in the allowed list ("shipped")

**Request:** `POST https://petstore.swagger.io/v2/store/order`

**Body sent:**
```json
{ "id": 1703200514, "petId": 1703200511, "quantity": 1, "status": "shipped" }
```
**Expected:** 400 Invalid Order, nothing saved (docs, model `Order`: `status` — "Order Status", enum: `placed`, `approved`, `delivered`; responses: "400 Invalid Order").

**Actual:** 200 OK, response body:
```json
{"id":1703200514,"petId":1703200511,"quantity":1,"status":"shipped","complete":false}
```
**Proof it was saved:** `GET https://petstore.swagger.io/v2/store/order/1703200514` → 200, `{"id":1703200514,"petId":1703200511,"quantity":1,"status":"shipped","complete":false}`

**Severity:** Medium, because an order gets a status that no other part of the shop knows (filters, reports, delivery flow), and any client can write any text into it. No crash and no data loss, so not High.

**Evidence (curl):**
```bash
curl -X 'POST' 'https://petstore.swagger.io/v2/store/order' \
  -H 'accept: application/json' -H 'Content-Type: application/json' \
  -d '{ "id": 1703200514, "petId": 1703200511, "quantity": 1, "status": "shipped" }'
```

## 4. Automation
- File: `tests/belenichi_iulian_api.spec.ts`
- Tests: 6 · passed 5 · failed 1 (`DOC-GAP: an order with a status outside the list is rejected with 400`)
- The red test matches: T04 / bug report in section 3 (Expected 400, Received 200)
- Trace: sent `{"id":…,"petId":…,"quantity":1,"status":"shipped"}`, got `200` + the saved order with `"status":"shipped"`, took … ms (UI test from Lab 10: … ms)
