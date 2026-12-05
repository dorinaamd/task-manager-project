# Lab 11 · API testing — Vladislav Cojocari · my id: 1290320263

API: `https://petstore.swagger.io/v2` · Docs + Try it out: <https://petstore.swagger.io> · Tests: [`tests/vladislav-cojocari-api.spec.ts`](../../tests/vladislav-cojocari-api.spec.ts)

## 1. The docs say

- **POST /pet**: required = `name`, `photoUrls` (red star in the Pet model) · `status` ∈ {`available`, `pending`, `sold`} · responses listed = only `405 Invalid input` (no 200 is listed) · lock = yes 🔒 (`petstore_auth`).
- **POST /store/order**: types = `id` integer(int64), `petId` integer(int64), `quantity` integer(int32), `shipDate` string(date-time), `status` string, `complete` boolean · `status` ∈ {`placed`, `approved`, `delivered`} · responses listed = `200 successful operation`, `400 Invalid Order` · no required fields in the Order model · no lock.
- **GET /store/order/{orderId}**: valid ids = integers `>= 1` and `<= 10` ("Other values will generated exceptions") · listed responses `200`, `400 Invalid ID supplied`, `404 Order not found`.
- **Something the docs do NOT say:**
  - the minimum `quantity` of an order (is 0 or a negative number allowed?);
  - what "Other values will generated exceptions" means: a 400, a 404 or a 5xx;
  - `DELETE /store/order/{orderId}` lists only `400` and `404`: the success code is not documented;
  - `POST /pet` lists no success response at all, only `405`.

### Warm-up with my pet (Step 3)

| # | Request | My guess | Code | Body |
|---|---------|----------|------|------|
| 1 | `GET /pet/1290320263` (nobody created it) | 404 | **404** | `{"code":1,"type":"error","message":"Pet not found"}` |
| 2 | `POST /pet` `{id: 1290320263, name: "Lab11-vlad", photoUrls: [], status: "available"}` | 200 | **200** | the same pet, plus `"tags": []` |
| 3 | `GET /pet/1290320263` | 200 | **200** | name `Lab11-vlad` — the pet I sent |
| 4 | `DELETE /pet/1290320263`, then `GET` again | 200, then 404 | **200**, then **404** | `"message":"1290320263"`, then `Pet not found` |

## 2. Test cases

"Expected" was written from the docs before each request was sent. ★ = Swagger UI refused to send the request ("Please correct the following validation errors"); it was sent from code (curl / Playwright `request`).

| ID   | Request                         | Input                                   | Expected (docs)                         | Actual                                                         | P/F |
|------|---------------------------------|-----------------------------------------|-----------------------------------------|----------------------------------------------------------------|-----|
| T01  | POST /store/order, then GET     | my id, petId, qty 2, valid date, `placed` | 200 + same body; GET returns it        | 200 + same body; GET 200, same order                           | P   |
| T02  | POST /store/order               | quantity `0`, then `-5`                 | not stated (see Questions)              | 200 both; GET returns an order with `"quantity": -5`           | ?   |
| T03  | POST /store/order               | status `"shipped"` (not in the list)    | 400 Invalid Order                       | 200, saved with `"status": "shipped"`                          | F   |
| T04★ | POST /store/order               | quantity `"two"`                        | 400 Invalid Order                       | Swagger UI: blocked · code: **500** `something bad happened`   | F   |
| T05★ | POST /store/order               | shipDate `"tomorrow"`                   | 400 Invalid Order                       | Swagger UI: blocked · code: **500** `something bad happened`   | F   |
| T06  | POST /store/order               | empty body `{}`                         | 200 (no field is required) or 400       | 200, server invents `"id": 9223372000001084168`, qty 0          | P   |
| T07  | DELETE /store/order/{id} ×2     | my order, deleted twice                 | 1st: success · 2nd: 404 Order not found | 1st: 200 · 2nd: 404 `Order Not Found`                           | P   |
| T08  | POST /pet, then GET             | pet with no `name`                      | 405 Invalid input (`name` is required)  | 200, pet saved without a name; GET returns it                  | F   |
| T09★ | GET /store/order/{orderId}      | my 10-digit id `1290320293`             | 400 Invalid ID supplied (valid: 1–10)   | Swagger UI: blocked (`must be <= 10`) · code: **200**, the order | F   |
| T10  | POST /pet, then GET             | status `"eaten"` (not in the list)      | 405 Invalid input                       | 200, saved with `"status": "eaten"`                            | F   |

Evidence — Swagger UI blocks T04 and T09 before sending:

![T04 blocked by Swagger UI](swagger-T04-quantity-text-500.png)
![T09 blocked by Swagger UI](swagger-T09-order-id-10-digits.png)

Evidence — Swagger UI sends T02 and the server saves a negative quantity:

![T02 quantity -5 saved](swagger-T02-quantity-negative-200.png)

![T03 unknown status saved](swagger-T03-status-shipped-200.png)

## Questions for the team

- Is quantity `0` a valid order? Is a negative quantity (`-5`) ever valid? The docs give no minimum, and the server saves both.
- What should "Other values will generated exceptions" return for ids above 10: 400 or 404? Today it returns the order (200).
- An empty order `{}` is accepted and gets a server id above 9 quadrillion. Browsers round such numbers, so the id the client sees may not be the saved one. Should the server reject an order without `petId` and `quantity`?

## 3. Bug report

**Title:** `POST /store/order` returns 500 "something bad happened" when `quantity` is text

**Request:** `POST https://petstore.swagger.io/v2/store/order`

**Body sent:**

```json
{ "id": 1290320276, "petId": 1, "quantity": "two", "status": "placed" }
```

**Expected:** `400 Invalid Order` (docs: response `400` — "Invalid Order"; model: `quantity` is `integer (int32)`).

**Actual:** `500` with body `{"code":500,"type":"unknown","message":"something bad happened"}`.

**Proof of what was saved:** `GET https://petstore.swagger.io/v2/store/order/1290320276` → `404 {"code":1,"type":"error","message":"Order not found"}`. Nothing is saved, but the client gets a server error for its own mistake and cannot tell it apart from a real outage. The same 500 happens for `shipDate: "tomorrow"` (T05).

**Severity:** Major — a client error is reported as a server failure (5xx). Retry logic will retry a request that can never succeed, and monitoring will count user typos as outages. The message gives no hint about which field is wrong.

**Evidence (curl):**

```bash
curl -X 'POST' 'https://petstore.swagger.io/v2/store/order' -H 'accept: application/json' -H 'Content-Type: application/json' -d '{ "id": 1290320276, "petId": 1, "quantity": "two", "status": "placed" }'
```

## 4. Automation

- Tests: **6** · passed **5** · failed **1** (`DOC-GAP: an order with quantity as text is rejected with 400 Invalid Order`).
- The red test matches **T04** and the bug report: `Expected: 400` · `Received: 500` · `> 75 |   expect(res.status()).toBe(400);`
- Every green test was broken once on purpose and seen red:

| Test | Change | Failure |
|------|--------|---------|
| an unknown pet returns 404 | `404` → `200` | `Expected: 200` · `Received: 404` |
| an unknown pet returns 404 | `'Pet not found'` → `'pet not found'` | `Expected: "pet not found"` · `Received: "Pet not found"` |
| my pet can be created and read back | name → `'Lab11-other'` | `Expected: "Lab11-other"` · `Received: "Lab11-vlad"` |
| my pet is gone after delete | last `404` → `200` | `Expected: 200` · `Received: 404` |
| order round trip | quantity `2` → `3` | `Expected: 3` · `Received: 2` |
| deleting an order twice | `'Order Not Found'` → `'Order not found'` | `Expected: "Order not found"` · `Received: "Order Not Found"` |

- Every test that creates data deletes it, and each uses its own id: `MY_ID` … `MY_ID + 4`.
- **Trace** (report → red test → Traces → Network):
  - sent: `POST /v2/store/order` with `{"id":1290320267,"petId":1290320263,"quantity":"two","status":"placed"}`;
  - got: **500 Server Error**, body `{"code":500,"type":"unknown","message":"something bad happened"}`;
  - took: **860 ms** for the POST (the whole test ~0.8 s). A UI test from Lab 10 took 0.3–0.6 s once the browser was open, and 5.6 s for the failing one (the 5 s `expect` retry). An API test needs no browser, and most of its time is the network round trip to the Petstore server.

![HTML report](lab11-html-report.png)

![trace network](lab11-trace-network.png)
