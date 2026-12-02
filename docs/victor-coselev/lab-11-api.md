# Lab 11 · API testing — Coșelev Victor · my id: 1729405813

## 1. The docs say

- **POST `/pet`:** required = `name`, `photoUrls`; `status` ∈ `{available, pending, sold}`; responses listed = only `405 Invalid input` (no `200` listed); lock = 🔒 (`petstore_auth` OAuth2: `write:pets`, `read:pets`).
- **POST `/store/order`:** types = `id` (`int64`), `petId` (`int64`), `quantity` (`int32`), `shipDate` (`string`, `date-time`), `status` (`string`), `complete` (`boolean`); no required fields marked in Model `Order`; `status` ∈ `{placed, approved, delivered}`; responses listed = `200 successful operation`, `400 Invalid Order`; lock = none.
- **GET `/store/order/{orderId}`:** valid ids = integer IDs with value `>= 1` and `<= 10` (*„For valid response try integer IDs with value >= 1 and <= 10. Other values will generated exceptions”*); responses listed = `200 successful operation`, `400 Invalid ID supplied`, `404 Order not found`.
- **Something the docs do NOT say:** `POST /pet` does not list a `200` success response at all, and the `Order` model does not specify any required fields or whether `quantity <= 0` is allowed.

## 2. Test cases

| ID | Request | Input | Expected (docs) | Actual | P/F |
| --- | --- | --- | --- | --- | --- |
| T01 | `POST /store/order` + `GET` | `id: 1729405813`, `quantity: 2`, `status: "placed"` | `200` + same body on `GET` | `200` + same order returned on `GET` | P |
| T02 | `POST /store/order` | `quantity: 0`, then `quantity: -5` | `400 Invalid Order` (negative quantity is invalid) | `200`, saved with `quantity: 0` and `quantity: -5` (confirmed via `GET`) | F |
| T03 | `POST /store/order` | `status: "flying"` (not in enum) | `400 Invalid Order` (`status` must be `placed`/`approved`/`delivered`) | `200`, saved with `status: "flying"` | F |
| T04* | `POST /store/order` | `quantity: "two"` (string instead of `int32`) | `400 Invalid Order` | Blocked by Swagger UI; sent via code → `500 {"code":500,"type":"unknown","message":"something bad happened"}` | F |
| T05* | `POST /store/order` | `shipDate: "tomorrow"` (invalid `date-time`) | `400 Invalid Order` | Blocked by Swagger UI; sent via code → `500 {"code":500,"type":"unknown","message":"something bad happened"}` | F |
| T06 | `POST /store/order` | `{}` (empty body) | `400 Invalid Order` | `200`, saved with `id: 9223372036854775807`, `petId: 0`, `quantity: 0`, `complete: false` | F |
| T07 | `DELETE /store/order/{id}` ×2 | `id: 1729405813` (twice) | First `200`, second `404 Order not found` | First `200`, second `404 {"code":404,"type":"unknown","message":"Order Not Found"}` | P |
| T08 | `POST /pet` + `GET` | `id: 1729405816`, no `name` field | `405 Invalid input` (`name` is required in `Pet` model) | `200`, saved pet without `name` (confirmed via `GET`) | F |
| T09 | `GET /store/order/{orderId}` | 10-digit id (`1729405823`) | Exception / `400` or `404` (docs say valid IDs are `1..10`) | `200` + returns the order | F |

## Questions for the team

- Is `quantity: 0` allowed for a store order? The docs do not state a minimum value.
- Why does `POST /pet` show an OAuth2 lock (`petstore_auth`) in Swagger UI while accepting unauthenticated requests?
- Are `id`, `petId`, and `quantity` supposed to be required on `POST /store/order`?

## 3. Bug report

- **Title:** `POST /pet` accepts and saves a pet without the required `name` field
- **Request:** `POST https://petstore.swagger.io/v2/pet`
- **Body sent:**
  ```json
  {
    "id": 1729405816,
    "photoUrls": [],
    "status": "available"
  }
  ```
- **Expected:** `405 Invalid input` (docs: `Pet` model marks `name` as required `*`, and `POST /pet` lists `405 Invalid input`).
- **Actual:** `200 OK` with response body `{"id":1729405816,"photoUrls":[],"tags":[],"status":"available"}`.
- **Proof it was saved:** `GET https://petstore.swagger.io/v2/pet/1729405816` → `200 OK` with `{"id":1729405816,"photoUrls":[],"tags":[],"status":"available"}` (nameless pet persisted in the store).
- **Severity:** High — breaks the documented API contract and allows corrupted/incomplete records to be stored and displayed to clients.
- **Evidence:**
  ```bash
  curl -X 'POST' \
    'https://petstore.swagger.io/v2/pet' \
    -H 'accept: application/json' \
    -H 'Content-Type: application/json' \
    -d '{"id": 1729405816, "photoUrls": [], "status": "available"}'
  ```

## 4. Automation

- **Tests:** 6 · passed 5 · failed 1 (`DOC-GAP: POST /pet without required name returns 405 Invalid input`)
- **The red test matches:** `T08` / Bug report above
- **Trace:**
  - **Body sent:** `{"id":1729405816,"photoUrls":[],"status":"available"}`
  - **Code and body returned:** `200` · `{"id":1729405816,"photoUrls":[],"tags":[],"status":"available"}`
  - **Duration:** `~844 ms` for the `POST` request (`720 ms` test execution; all 6 API tests ran in `5.2s` without opening a browser, much faster than UI tests from Lab 10).
