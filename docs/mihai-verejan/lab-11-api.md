# Lab 11 · API testing — Mihai Verejan · my id: 1012200612

## 1. The docs say

- `POST /pet`: required = `id`, `name`, `photoUrls`; `status` is in `{available, pending, sold}`; responses listed = `405 Invalid input`; no lock? No authentication lock is shown for this endpoint.
- `POST /store/order`: fields are `id` integer, `petId` integer, `quantity` integer, `shipDate` date-time, `status` enum `{placed, approved, delivered}`, and `complete` boolean; responses listed = `200` valid and `400 Invalid Order`.
- `GET /store/order/{orderId}`: valid integer IDs are described as values from 1 through 10; another id should produce `400 Invalid ID supplied`; `404` covers an order that is not found.
- Something the docs do NOT say: the limit for the order id range is not enforced clearly in practice, and the docs do not state whether `quantity` must be positive or what happens when `quantity` is zero.

## 2. Test cases

| ID | Request | Input | Expected (docs) | Actual | P/F |
|---|---|---|---|---|---|
| T01 | `POST /store/order` | id 1012200612, quantity 2, status placed | 200 + same body | 200 + same body | P |
| T02 | `POST /store/order` | quantity 0 | ambiguous; docs do not forbid zero | 200, quantity 0 saved | P |
| T03 | `POST /store/order` | quantity -5 | ambiguous; docs do not forbid negative integers | 200, quantity -5 saved | P |
| T04 | `POST /store/order` | status unknown-status | 400 Invalid Order | 200, unknown-status saved | F |
| T05 | `POST /store/order` | quantity `"two"` | 400 Invalid Order | 500, unknown internal error | F |
| T06 | `POST /store/order` | shipDate `"tomorrow"` | 400 Invalid Order | 500, unknown internal error | F |
| T07 | `POST /store/order` | empty body `{}` | 400 Invalid Order or 405? Docs do not list required order fields clearly | 200, default values saved | F |
| T08 | `GET /store/order/{orderId}` | id 1012200612 | 400 Invalid ID supplied | 404 Order Not Found | F |
| T09 | `DELETE /store/order/{orderId}` | delete order twice | first 200, second 404 | second delete 404 in automation | P |
| T10 | `POST /pet` then `GET /pet/{petId}` | unique pet id, name Lab11-mihai | 200 create and 200 read back | 200 and same body | P |

## Questions for the team

- Is quantity 0 a valid order? The docs do not say.
- Is a negative quantity valid? The docs do not say.
- Which response should invalid order data use: `400 Invalid Order` or `500`?

## 3. Bug report

**Title:** POST /store/order accepts an enum value not listed in the docs

**Request:** `POST https://petstore.swagger.io/v2/store/order`

**Body sent:**
```json
{"id":1012200614,"petId":1012200612,"quantity":1,"status":"unknown-status","complete":false}
```

**Expected:** `400 Invalid Order` because the docs allow status only as `placed`, `approved`, or `delivered`.

**Actual:** `200`, and the response contains the unlisted status `unknown-status`.

**Proof it was saved:** `GET /store/order/1012200614` returned HTTP 200:
```json
{"id":1012200614,"petId":1012200612,"quantity":1,"status":"unknown-status","complete":false}
```

**Severity:** Medium because invalid order status data can reach storage and later break filtering or workflows.

**Evidence:** the curl command from Swagger:
```sh
curl -X 'POST' 'https://petstore.swagger.io/v2/store/order' \
  -H 'accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{"id":1012200614,"petId":1012200612,"quantity":1,"status":"unknown-status","complete":false}'
```

## 4. Automation

- Tests: 6; passed 5; failed 1 (`DOC-GAP: an order id above 10 returns 400 Invalid ID supplied`)
- The red test matches T08 and the id-range documentation.
- Trace: the request sent `GET https://petstore.swagger.io/v2/store/order/1012200612`, the server returned `404`, and the failing assertion took approximately `586 ms` in the Playwright trace.
