# Lab 11 — API testing: Swagger Petstore

**Student:** Ivan  
**API:** `https://petstore.swagger.io/v2`  
**Run date:** 2026-12-06  
**Test ID:** `8612064831` (ten-digit ID used for this run)

## 1. The docs say

- `POST /pet`: model `Pet` marks `name` and `photoUrls` as required. `status` is one of `available`, `pending`, `sold`.
- `POST /store/order`: `quantity` is an integer; `shipDate` is a date-time string; `status` is one of `placed`, `approved`, `delivered`; `complete` is boolean. Responses list `200` and `400 Invalid Order`.
- `GET /store/order/{orderId}`: responses list `200`, `400 Invalid ID supplied`, and `404 Order not found`.
- The docs do not define a valid range for `quantity` or say how invalid values should be handled beyond listing `400 Invalid Order`.

## 2. Test cases

Expected results were written from the Swagger contract before requests. `*` marks a required-field case sent directly by API request because it tests server validation independently of Swagger UI form validation.

| ID | Request / input | Expected (docs) | Actual | Result |
|---|---|---|---|---|
| T01 | `GET /pet/8612064831` before creation | `404`, pet not found | `404`, `Pet not found` | P |
| T02 | `POST /pet` with id, name, `photoUrls`, status | `200`; accepted pet | `200`; accepted | P |
| T03 | `GET /pet/8612064832` after creation | `200`; same id and name | `200`; id and name matched | P |
| T04 | `DELETE /pet/8612064832`, then GET | delete succeeds; follow-up GET `404` | DELETE succeeded; GET `404` | P |
| T05 | `POST /store/order` id `8612064833`, quantity `2`, then GET | create succeeds and GET returns same id and quantity | POST `200`; GET `200`; values matched | P |
| T06 | `GET /store/order/8612064836` | `404 Order not found` | `404 Order not found` | P |
| T07 | `GET /store/order/abc` | `400 Invalid ID supplied` | `404`, `java.lang.NumberFormatException: For input string: "abc"` | F |
| T08* | `POST /pet` with id and `photoUrls`, omitting required `name` | `400` validation error; required property must not be accepted as missing | `200`; record persisted without `name` (GET confirmed); DELETE cleanup `200` | F |

Additional checks in the Playwright run: `GET /pet/findByStatus?status=sold` returned `200` and every returned pet had status `sold`; create/read/delete round trips passed. Negative `quantity=-5` returned `200` and was then deleted. Since the spec does not state that negative quantity is invalid, this is recorded for the team as an ambiguity, not classified as a failure.

### Questions for the team

- What range is valid for `quantity`? The schema only says integer; the API accepted `-5`.
- Does Swagger UI block a `POST /pet` body without `name`? The API accepted the request when sent directly.
- Should malformed `orderId` return the documented `400` rather than the observed `404`?

## 3. Bug report

**Title:** `[POST /pet] accepts and saves a pet without the required name`  
**Request:** `POST https://petstore.swagger.io/v2/pet`  
**Body sent:**

```json
{"id":8612064839,"photoUrls":[],"status":"available"}
```

**Expected:** `400` validation error; Swagger model marks `name` as required.  
**Actual:** `200` with `{"id":8612064839,"photoUrls":[],"tags":[],"status":"available"}`.  
**Proof it was saved:** `GET /pet/8612064839` returned `200` with the same record and no `name`.  
**Cleanup:** `DELETE /pet/8612064839` returned `200`.  
**Severity:** Major — the API persists a record that violates its required-field contract.  
**Evidence (reproducible cURL):**

```sh
curl -i -X POST 'https://petstore.swagger.io/v2/pet' \
  -H 'Content-Type: application/json' \
  -d '{"id":8612064839,"photoUrls":[],"status":"available"}'
```

Separate documented response mismatch: `GET /store/order/abc` returned `404` with a Java `NumberFormatException` in the response body instead of `400 Invalid ID supplied`.

## 4. Automation and trace

Run: `6 tests — 5 passed, 1 failed`. The failing `DOC-GAP` test is T07; expected `400`, received `404`. T08 is an additional manual API contract finding.

Trace file produced by Playwright: `test-results/ivan-api-DOC-GAP-non-integer-order-id-returns-documented-400/trace.zip`. It captures `GET https://petstore.swagger.io/v2/store/order/abc`; response status `404`; response body `{"code":404,"type":"unknown","message":"java.lang.NumberFormatException: For input string: \"abc\""}`; request-to-response time about `536 ms`. The trace confirms the GET had no request body. A comparable Lab 10 UI-test duration was not recorded here.

The API tests use Playwright's `request` fixture; no browser window is required. Pet/order fixtures are deleted after the round-trip checks.
