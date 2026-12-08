# Lab 11 · API testing — Alexandru Cucobco · my id: 1140920038

## 1. The docs say

Specification notes read directly from [Swagger Petstore v2](https://petstore.swagger.io/) (`swagger.json` v1.0.7, base URL `https://petstore.swagger.io/v2`) **before** executing requests:

- **`POST /pet`** (*Add a new pet to the store*):
  - **Required fields (red `*` in Model tab)**: `name` (`string`, example `"doggie"`) and `photoUrls` (`[string]`). Optional fields: `id` (`integer($int64)`), `category` (`Category`: `id` int64, `name` string), `tags` (`[Tag]`: `id` int64, `name` string), `status` (`string`).
  - **Allowed `status` values**: `status` ∈ `{available, pending, sold}` (`Enum: [ "available", "pending", "sold" ]`).
  - **Responses listed**: **only `405 Invalid input`** (`200` is not listed at all in the Responses table).
  - **Lock 🔒**: **Yes** — `petstore_auth` (OAuth2 scopes `write:pets`, `read:pets`).
- **`POST /store/order`** (*Place an order for a pet*):
  - **Field types**: `id` (`integer($int64)`), `petId` (`integer($int64)`), `quantity` (`integer($int32)`), `shipDate` (`string($date-time)`), `status` (`string`), `complete` (`boolean`, default `false`). **No fields have a red `*`** (zero required fields in the `Order` model).
  - **Allowed `status` values**: `status` ∈ `{placed, approved, delivered}` (`Enum: [ "placed", "approved", "delivered" ]`).
  - **Responses listed**: `200 successful operation` (returns `Order` schema) and `400 Invalid Order`.
  - **What `400 Invalid Order` should cover**: malformed JSON, wrong field types (e.g., string `"two"` for `int32` `quantity` or `"tomorrow"` for ISO-8601 `shipDate`), negative quantities (`quantity < 0`), or an `Order` `status` value outside `{placed, approved, delivered}`.
  - **Lock 🔒**: **No** (public endpoint).
- **`GET /store/order/{orderId}`** (*Find purchase order by ID*):
  - **Grey description sentence**: *"For valid response try integer IDs with value >= 1 and <= 10. Other values will generated exceptions"* (path parameter `orderId` is `integer($int64)`, required, `minimum: 1`, `maximum: 10`).
  - **Valid IDs promised**: integers from `1` to `10` (`1 <= orderId <= 10`), returning `200 successful operation` (`Order`) if present or `404 Order not found` if absent.
  - **Other IDs (`< 1`, `> 10`, or non-integers)**: according to the parameter constraints and listed responses (`200`, `400 Invalid ID supplied`, `404 Order not found`), out-of-range or non-integer IDs should be rejected with `400 Invalid ID supplied` (never `500`).
  - **Lock 🔒**: **No**.
- **Supporting pet endpoints used in warm-up & cleanup (`GET /pet/{petId}`, `DELETE /pet/{petId}`)**:
  - **`GET /pet/{petId}`**: required path `petId` (`integer($int64)`); responses listed = `200 successful operation` (`Pet`), `400 Invalid ID supplied`, `404 Pet not found`; lock 🔒 = **yes** (`api_key`).
  - **`DELETE /pet/{petId}`**: optional header `api_key` (`string`) + required path `petId` (`integer($int64)`); responses listed = **only `400 Invalid ID supplied` and `404 Pet not found`** (`200` is missing); lock 🔒 = **yes** (`petstore_auth`: `write:pets`, `read:pets`).
- **Something the docs do NOT say**:
  - **Missing `200` responses**: `POST /pet`, `DELETE /pet/{petId}`, and `DELETE /store/order/{orderId}` never list `200` in their Responses tables, even though all three return `200` when successful.
  - **Unexplained lock 🔒 behavior**: `POST /pet`, `GET /pet/{petId}`, and `DELETE /pet/{petId}` display OAuth2 / `api_key` locks, yet neither `401 Unauthorized` nor `403 Forbidden` is listed, and the docs never state what happens when no token/key is sent.
  - **Missing domain & integrity rules**: the docs do not state minimum/maximum bounds for `Order.quantity` (e.g., whether `0` or negative numbers are valid), maximum length or non-blank rules for `Pet.name`, whether `Order.petId` must reference an existing pet, or that omitting `id` generates `9223372036854775807` (`Long.MAX_VALUE`), which loses precision in browser JavaScript (`> Number.MAX_SAFE_INTEGER`).

---

## Warm-up round (Step 3 · pet lifecycle with `1140920038`)

1. `GET /pet/1140920038` (before creation) → Predicted `404` → Actual: `404` `{"code":1,"type":"error","message":"Pet not found"}`.
2. `POST /pet` (`{"id":1140920038,"name":"Lab11-Alexandru","photoUrls":[],"status":"available"}`) → Predicted `200` → Actual: `200` returning the created `Pet` JSON.
3. `GET /pet/1140920038` (read back) → Predicted `200` + `"Lab11-Alexandru"` → Actual: `200` `{"id":1140920038,"name":"Lab11-Alexandru","photoUrls":[],"tags":[],"status":"available"}` (exact match).
4. `DELETE /pet/1140920038` then `GET /pet/1140920038` → Predicted `200` then `404` → Actual: `200` `{"code":200,"type":"unknown","message":"1140920038"}`, then `404` `{"code":1,"type":"error","message":"Pet not found"}`.

---

## 2. Test cases

`Expected (docs)` was recorded from the OpenAPI specification **before** sending each request. `*` (starred) marks a request that Swagger UI blocked client-side before sending over HTTP.

| ID | Request | Input | Expected (docs) | Actual | P/F |
|----|---------|-------|-----------------|--------|:---:|
| T01 | `POST /store/order` then `GET /store/order/1140920038` | `id: 1140920038`, `petId: 1140920038`, `quantity: 2`, `shipDate: "2026-12-01T12:00:00.000Z"`, `status: "placed"`, `complete: false` | `200` + `Order` body echoed and persisted on `GET` | `200` + `{"id":1140920038,"petId":1140920038,"quantity":2,"shipDate":"2026-12-01T12:00:00.000+0000","status":"placed","complete":false}`; `GET` via HTTP returns identical order | P |
| T02 | `POST /store/order` | `id: 1140920049`, `petId: 7`, `quantity: -5`, `status: "placed"` | `400 Invalid Order` (negative order quantity is invalid) | **`200`** + saved `{"id":1140920049,"petId":7,"quantity":-5,"status":"placed","complete":false}` (`GET` confirms `-5` persisted) | **F** |
| T03 | `POST /store/order` | `id: 1140920042`, `petId: 1140920038`, `quantity: 1`, `status: "cancelled"` (not in `{placed, approved, delivered}`) | `400 Invalid Order` (`status` enum allows only `placed`, `approved`, `delivered`) | **`200`** + saved `{"id":1140920042,"petId":1140920038,"quantity":1,"status":"cancelled","complete":false}` (`GET` confirms `"cancelled"` persisted) | **F** |
| T04 | `POST /store/order` | `id: 1140920051`, `petId: 7`, `quantity: "two"`, `status: "placed"` | `400 Invalid Order` (`quantity` must be `integer($int32)`) | **`500`** `{"code":500,"type":"unknown","message":"something bad happened"}` (unhandled server error on client type error) | **F** |
| T05 | `POST /store/order` | `id: 1140920052`, `petId: 7`, `quantity: 1`, `shipDate: "tomorrow"`, `status: "placed"` | `400 Invalid Order` (`shipDate` must be ISO-8601 `date-time`) | **`500`** `{"code":500,"type":"unknown","message":"something bad happened"}` | **F** |
| T06 | `POST /store/order` | Empty JSON object `{}` | `200` + default `Order` (zero fields marked required in `Order` model) | `200` + `{"id":9223372036854775807,"petId":0,"quantity":0,"complete":false}` | P |
| T07 | `DELETE /store/order/1140920038` (twice) | Delete existing order `1140920038`, then repeat same `DELETE` | 1st `DELETE` → `200`; 2nd `DELETE` → `404 Order not found` | 1st `200` (`"message":"1140920038"`); 2nd `404` (`"message":"Order Not Found"`) | P |
| T08 | `POST /pet` | `{"id":1140920053,"photoUrls":[],"status":"available"}` (missing required `name *`) | `405 Invalid input` (`Pet` model marks `name` as required `*`) | **`200`** + saved `{"id":1140920053,"photoUrls":[],"tags":[],"status":"available"}` with no `name` field (`GET` confirms nameless pet persisted) | **F** |
| T09* | `GET /store/order/1140920038` | 10-digit `orderId = 1140920038` (`> 10`) | `400 Invalid ID supplied` (docs state valid IDs are `>= 1 and <= 10`, `maximum: 10`) | **`blocked by Swagger UI`** (*"Value must be less than or equal to 10"*); direct HTTP returns `200` when created or `404 Order not found` (never `400`) | **`*` / F** |
| T10 | `GET /pet/not-a-number` | Non-integer path parameter `petId = "not-a-number"` | `400 Invalid ID supplied` (`petId` is `integer($int64)`) | **`404`** `{"code":404,"type":"unknown","message":"java.lang.NumberFormatException: For input string: \"not-a-number\""}` (wrong code + leaks Java stack class) | **F** |

## Questions for the team

- **Is `quantity: 0` a valid order?** The `Order` schema specifies `integer($int32)` with no `minimum`. Sending `quantity: 0` (`id: 1140920048`) returned `200` and saved `"quantity": 0` — product/backend should clarify whether `0` is an allowed draft state or if `minimum: 1` is required.
- **Should `POST /store/order` enforce referential integrity on `petId`?** Currently an order can be placed for a non-existent or already-`sold` `petId` (`petId: 0` or `petId: 7`) and still returns `200`.
- **Are the OAuth2 / `api_key` locks 🔒 on `/pet` endpoints supposed to be enforced?** Swagger displays `petstore_auth` (`write:pets`, `read:pets`) on `POST /pet` and `DELETE /pet/{petId}`, yet unauthenticated requests succeed with `200`.
- **Why does `GET /store/order/{orderId}` claim only `1..10` are valid?** The backend stores and retrieves 10-digit `int64` order IDs without issue once Swagger UI's client-side `maximum: 10` check is bypassed — is `maximum: 10` stale sample documentation?

---

## 3. Bug report

- **Bug ID**: `BUG-API-01` (linked to `T03` and automated test `DOC-GAP`)
- **Title**: `POST /store/order` accepts and persists an order with an undocumented `status` value (`"cancelled"`) instead of returning `400 Invalid Order`
- **Environment**: Swagger Petstore v2 (`https://petstore.swagger.io/v2`, Swagger 2.0 spec v1.0.7) · Verified via Swagger UI / `curl` and Playwright `1.65.1` (`request` fixture) on macOS
- **Preconditions**: Order `1140920042` does not exist on the server (`GET /store/order/1140920042` returns `404 Order not found`).
- **Request**: `POST https://petstore.swagger.io/v2/store/order` (`Content-Type: application/json`, `Accept: application/json`)
- **Body sent**:
  ```json
  {
    "id": 1140920042,
    "petId": 1140920038,
    "quantity": 1,
    "status": "cancelled",
    "complete": false
  }
  ```
- **Expected**: `400 Invalid Order` — quoting the Swagger Petstore specification: in the `Order` model, `status` is defined as `"Order Status"` with `Enum: [ "placed", "approved", "delivered" ]`, and `POST /store/order` documents `400 Invalid Order` for invalid order inputs. The server must reject `"cancelled"` and must not persist the record.
- **Actual**: `200 OK` with response body:
  ```json
  {"id":1140920042,"petId":1140920038,"quantity":1,"status":"cancelled","complete":false}
  ```
- **Proof it was saved**: `GET https://petstore.swagger.io/v2/store/order/1140920042` → `200 OK` with body:
  ```json
  {"id":1140920042,"petId":1140920038,"quantity":1,"status":"cancelled","complete":false}
  ```
- **Severity & Priority**: **Severity: Major · Priority: P1 (High)** — because the API does not merely return a wrong HTTP code: it writes corrupted enum state (`"status": "cancelled"`, or any arbitrary string) into persistent storage. Downstream fulfillment queues, reporting dashboards, and strongly typed OpenAPI clients expecting `placed | approved | delivered` will fail to parse or silently drop affected orders. Not Critical because the service does not crash or leak unauthorized user data.
- **Evidence**: Reproducible `curl` commands (create invalid order + read back proof + clean up):
  ```bash
  curl -X 'POST' \
    'https://petstore.swagger.io/v2/store/order' \
    -H 'accept: application/json' \
    -H 'Content-Type: application/json' \
    -d '{
    "id": 1140920042,
    "petId": 1140920038,
    "quantity": 1,
    "status": "cancelled",
    "complete": false
  }'

  # Verify the invalid status was persisted in the store:
  curl -X 'GET' 'https://petstore.swagger.io/v2/store/order/1140920042' -H 'accept: application/json'
  ```

---

## 4. Automation

- **Spec file**: `tests/alexandru-cucobco-api.spec.ts`
- **Tests**: **6** · **passed 5** · **failed 1** (`DOC-GAP an order with an undocumented status value is rejected with 400`)
- **The red test matches**: **`T03`** in the test-case table and **`BUG-API-01`** in Section 3 (`Expected: 400`, `Received: 200`).
- **Isolation & clean-up**: Every test uses a distinct ID offset from `MY_ID = 1140920038` (`1140920137` for unknown-pet `404`, `1140920038` for create/update/read-back, `1140920039` for delete verification, `1140920040` for order round-trip + double delete, `1140920041` for `findByStatus?status=sold`, and `1140920042` for `DOC-GAP`) and deletes every record it creates inside `finally` blocks so no test data stays behind even when an assertion fails.
- **Intentional break check (Steps 6b–7)**: Before trusting the 5 green tests, each assertion was temporarily inverted once (e.g., `toBe(200)` vs `404`, `'pet not found'` lowercase vs `'Pet not found'`, wrong `quantity`, wrong `status`) to confirm Playwright failed on the exact expected assertion line, then restored.

### Step 9 · Trace inspection (`npx playwright show-report` → `DOC-GAP` → `trace.zip` → Network tab)

1. **What body did your test send, exactly?**
   `POST https://petstore.swagger.io/v2/store/order` (`Content-Type: application/json`) sent the exact 87-byte JSON payload:
   ```json
   {"id":1140920042,"petId":1140920038,"quantity":1,"status":"cancelled","complete":false}
   ```
2. **What code and body came back?**
   Status **`200 OK`** (`Content-Type: application/json`, `87 bytes`) with response body:
   ```json
   {"id":1140920042,"petId":1140920038,"quantity":1,"status":"cancelled","complete":false}
   ```
   (Followed in `finally` by `DELETE https://petstore.swagger.io/v2/store/order/1140920042` → `200 OK` `{"code":200,"type":"unknown","message":"1140920042"}` so the public Petstore stayed clean.)
3. **How many milliseconds did it take? Compare with a UI test from Lab 10.**
   - **API test timing**: The entire `DOC-GAP` test completed in **`720 ms`**. Inside the trace's Network tab, the first `POST /store/order` call took **`837.6 ms`** total (`2.3 ms` DNS + `418.6 ms` TCP/SSL handshake + `139.5 ms` server wait + `0.3 ms` download), while the follow-up `DELETE` over the reused keep-alive connection took only **`139.5 ms`**.
   - **Comparison with Lab 10 UI tests**: A passing Chromium UI test in Lab 10 (launching a browser page, running `page.goto('/')`, loading Vite/React bundles, typing into inputs, clicking buttons, and checking DOM visibility) typically takes **1,500–3,000 ms**, and a failing UI test takes **5,000+ ms** waiting on Playwright's locator assertion timeout plus screenshot capture. Playwright's `request` fixture skips the browser engine, HTML/CSS layout, and React rendering altogether, exchanging compact JSON directly over HTTP in a fraction of a second.
