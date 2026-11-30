# Lab 11 — Swagger Petstore API test cases

## Scope and contract

**Endpoint:** `GET /store/order/{orderId}`  
**Base URL:** `https://petstore.swagger.io/v2`  
**Purpose:** Find a purchase order by its ID.

The Swagger contract defines `orderId` as a required integer. It lists `200` for a found order, `400` for an invalid ID, and `404` when no order exists. The documented model includes `id`, `petId`, `quantity`, `shipDate`, `status`, and `complete`; `status` is one of `placed`, `approved`, or `delivered`.

## Test cases

| ID | Type | Request | Expected | Reason |
|---|---|---|---|---|
| API-01 | Positive | `GET /store/order/1` | `200`; returned `id` is `1` and the order has expected fields | A known order can be retrieved and the response represents the requested order. |
| API-02 | Positive | `GET /store/order/5` | `200`; returned `id` is `5` and the status is an allowed value | A second known order verifies the response is not tied to one fixture. |
| API-03 | Negative | `GET /store/order/999999` | `404 Order not found` | A valid integer that has no matching order should use the documented not-found response. |
| API-04 | Negative | `GET /store/order/abc` | `400 Invalid ID supplied` | The path parameter is documented as an integer; invalid input should be a client error, not a server exception. |
| API-05 | Negative | `GET /store/order/0` | `404 Order not found` | Zero is an integer, but there is no order with this ID in the demo store. |

## Execution results

Executed against the public demo API on 2026-11-30. API-01, API-02, API-03, and API-05 matched the expected results. API-04 failed: the API returned `404` with `java.lang.NumberFormatException: For input string: "abc"` instead of the documented `400` invalid-ID response. This is a contract mismatch and exposes implementation detail in the error body. Playwright result: **4 passed, 1 failed**.

The Petstore is a shared demo service, so fixture data and results may change. The tests do not create or delete shared orders.

## How to run

```sh
npm run test:api
```

