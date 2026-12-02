# Lab 11 · API testing — Damian Cristian (TI-241) · my id: 1021220267

API under test: Swagger Petstore, `https://petstore.swagger.io/v2` (docs: `https://petstore.swagger.io/v2/swagger.json`).
Ids I used: `1021220267` (my id) and `1021220267 + n` for extra records, so no two tests share an id.
All manual requests were sent with `curl` on 2 Dec 2026. Everything I created was deleted afterwards, and I checked with GET that it returned 404.

## 1. The docs say

- **POST /pet**: required = `name`, `photoUrls` (`id`, `category`, `tags`, `status` are optional). `status` ∈ {`available`, `pending`, `sold`}. Responses listed = **only `405 Invalid input`**, there is no 200 in the list. Lock = yes, 🔒 `petstore_auth` (`write:pets`, `read:pets`).
- **POST /store/order**: types = `id` integer (int64), `petId` integer (int64), `quantity` integer (int32), `shipDate` string (date-time), `status` string, `complete` boolean. No field is marked as required. `status` ∈ {`placed`, `approved`, `delivered`}. Responses listed = `200 successful operation` (returns an Order) and `400 Invalid Order`. No lock.
- **GET /store/order/{orderId}**: valid ids = integers from 1 to 10 ("For valid response try integer IDs with value >= 1 and <= 10", and the parameter has `minimum: 1`, `maximum: 10`). Other ids → "Other values will generated exceptions". The listed responses are `400 Invalid ID supplied` and `404 Order not found`.
- **Something the docs do NOT say**:
  - Whether `quantity` may be 0 or negative. It is only typed `int32`, with no minimum.
  - What "Invalid Order" (400) covers. My reading is a wrong type, a status outside the enum, or a bad date.
  - What a successful POST /pet returns, since no 200 is listed.
  - That the 🔒 is not enforced. Every call in this lab worked without a key or token.
  - What happens with an id above 10 that really exists (see T02).

## 2. Test cases

"Expected" was written from the docs before each request was sent. "Actual" is what the server answered.

| ID  | Request | Input | Expected (docs) | Actual | P/F |
|-----|---------|-------|-----------------|--------|-----|
| W1  | GET /pet/1021220267 | pet not created yet | 404 `Pet not found` | 404 `{"code":1,"type":"error","message":"Pet not found"}` | P |
| W2  | POST /pet | id 1021220267, name `Lab11-damian`, status available | success, body = my pet (only 405 is listed) | 200, same pet + `"tags":[]` | P |
| W3  | GET /pet/1021220267 | after W2 | 200, name `Lab11-damian` | 200, name `Lab11-damian`, status `available` | P |
| W4  | DELETE /pet/1021220267, then GET | after W3 | 200, then 404 | 200 `{"message":"1021220267"}`, then 404 `Pet not found` | P |
| T01 | POST /store/order | id 1021220267, petId 1021220267, qty 2, status `placed`, shipDate `2026-12-03T10:00:00.000Z` | 200 + same body | 200 + same body (shipDate shown as `...000+0000`) | P |
| T02 | GET /store/order/1021220267 | my 10-digit id (above maximum 10) | 400 Invalid ID ("other values will generate exceptions") | 200 + my order | F |
| T03 | POST /store/order | quantity `0` | not defined by docs | 200, order saved with `"quantity":0` | ? (question) |
| T04 | POST /store/order | status `"lost"` (not in enum) | 400 Invalid Order | 200, order saved with `"status":"lost"` (GET returns it) | F |
| T05 | POST /store/order | quantity `-5` | 400 Invalid Order (my reading) | 200, order saved with `"quantity":-5` (GET returns it) | ? (question) |
| T06 | POST /store/order | quantity `"two"` (text, not int32) | 400 Invalid Order | **500** `{"code":500,"type":"unknown","message":"something bad happened"}` | F |
| T07 | POST /store/order | shipDate `"tomorrow"` (not date-time) | 400 Invalid Order | **500** `something bad happened` | F |
| T08 | POST /store/order | empty body `{}` | 400 Invalid Order (nothing to order) | 200, order created with server id `9223372000001085116`, `petId 0`, `quantity 0` | ? (question) |
| T09 | DELETE /store/order/1021220267, twice | after T01 | 200, then 404 Order not found | 200, then 404 `{"message":"Order Not Found"}` | P |
| T10 | POST /pet | no `name` (required) | 405 Invalid input | 200, pet saved without a name (GET returns it) | F |
| T11 | POST /pet | status `"lost"` (not in enum) — my own idea | 405 Invalid input | 200, pet saved with `"status":"lost"` | F |

No row is starred. I sent every request with curl, which does not validate the body against the schema the way Swagger UI does, so none was blocked.

Totals: 15 rows · 6 P · 6 F · 3 questions.

## Questions for the team

- Is an order with `quantity: 0` valid? The docs do not say (T03).
- Should a negative quantity be rejected? It is only typed `int32` (T05).
- Is an empty order `{}` acceptable? No field in `Order` is marked required, but the saved order has `petId 0` and `quantity 0` (T08).
- Should the GET /store/order description be updated? It says only ids 1–10 work, but larger ids that exist are returned (T02).
- The 🔒 on POST /pet and DELETE /pet is never checked. Is auth supposed to be enforced?

## 3. Bug report

**Title:** POST /store/order saves an order with a status outside the allowed enum (`"lost"`) instead of returning 400

**Request:** `POST https://petstore.swagger.io/v2/store/order`

**Body sent:**

```json
{ "id": 1021220279, "petId": 1021220267, "quantity": 1, "status": "lost" }
```

**Expected:** `400 Invalid Order`. The docs define `Order.status` as `"enum": ["placed", "approved", "delivered"]` and list `"400": { "description": "Invalid Order" }` for this endpoint.

**Actual:** `200 OK`, and the order comes back with the invalid status:

```json
{"id":1021220279,"petId":1021220267,"quantity":1,"status":"lost","complete":false}
```

**Proof it was saved:** `GET https://petstore.swagger.io/v2/store/order/1021220279` → `200`, with the same body including `"status":"lost"`.

**Severity:** Medium (major for data quality). The server stores orders in a state the API itself says cannot exist. Any client that switches on `placed | approved | delivered` (order tracking, reports, shipping) gets a value it cannot handle, and the bad record stays in the store. `POST /pet` has the same problem with `status: "lost"` (T11).

**Evidence (paste into a terminal; delete the order afterwards):**

```bash
curl -X POST 'https://petstore.swagger.io/v2/store/order' \
  -H 'Content-Type: application/json' \
  -d '{"id":1021220279,"petId":1021220267,"quantity":1,"status":"lost"}'
curl 'https://petstore.swagger.io/v2/store/order/1021220279'
curl -X DELETE 'https://petstore.swagger.io/v2/store/order/1021220279'
```

## 4. Automation

Spec file: `tests/damian-cristian-api.spec.ts`. It uses the `request` fixture only, with no browser.
Run alone: `npx playwright test tests/damian-cristian-api.spec.ts`. The config still starts the Daybreak dev server, but these tests do not use it.

| # | Test | From table | Result |
|---|------|-----------|--------|
| 1 | an unknown pet returns 404 with "Pet not found" | W1 | Pass |
| 2 | my pet can be created and read back (id `MY_ID`) | W2, W3 | Pass |
| 3 | my pet is gone after delete (id `MY_ID + 1`) | W4 | Pass |
| 4 | an order round trip keeps quantity and status (id `MY_ID + 2`) | T01 | Pass |
| 5 | findByStatus=sold returns only sold pets | own (option B) | Pass |
| 6 | deleting the same order twice answers 200, then 404 (id `MY_ID + 3`) | T09 | Pass |
| 7 | DOC-GAP: an order with a status outside the enum is rejected with 400 (id `MY_ID + 4`) | T04 / bug report | **FAIL** (on purpose) |

- Tests: 7 · passed 6 · failed 1 (DOC-GAP status enum). Summary line of the run: `1 failed`, `6 passed (8.0s)`.
- Every green test was red once on purpose. I ran a temporary copy of the file with one assertion changed in each test, and all of them failed with a clear Expected / Received. For example, `"pet not found"` vs `"Pet not found"`, quantity `4` vs `3`, `200` vs `404`. Then I deleted the copy.
- The red test matches **T04** and the bug report in section 3. It asserts what the docs say (400), not what the API does. Failure: `Expected: 400`, `Received: 200`, line `expect(status).toBe(400)`.
- Every test that creates data deletes it. The DOC-GAP test deletes its order before the assertion, so the failure does not leave the order behind. After the final run, GET on ids `MY_ID` … `MY_ID + 4` answered 404.
- **Trace of the red test** (report → DOC-GAP test → Traces → POST step → Network):
  - **Sent:** `POST /v2/store/order` with `{"id":1021220271,"petId":1021220267,"quantity":1,"status":"lost","complete":false}` (82 bytes, `content-type: application/json`).
  - **Got:** `200 OK`. The body is identical to what was sent, including `"status":"lost"`. The server is `Jetty(9.2.9.v20150224)`.
  - **Took:** 1031 ms for the POST. About 504 ms of that was the TLS connection, and the server wait was about 172 ms. The cleanup DELETE took 161 ms. Compare a Lab 10 UI test ("F1: a created task shows its title...") at 435 ms: it runs against the local dev server, so it is faster here than one call to the remote Petstore. An API test has no page to load, but it pays for the network.
