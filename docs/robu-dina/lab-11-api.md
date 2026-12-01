
# Laboratory 11 – API Testing: Swagger and Playwright

**Student:** Robu Dina  
**Application:** Swagger Petstore API  
**Base URL:** https://petstore.swagger.io/v2  
**Testing tools:** Swagger UI, Playwright  
**Test date:** December 1, 2026

## 1. The docs say

### POST /pet

**Description:** Add a new pet to the store.

**Request body:** JSON object containing information about a pet.

Important fields:
- `id` – pet identifier
- `name` – pet name (required)
- `photoUrls` – list of photo URLs (required)
- `status` – pet availability status

Documented status values:
- `available`
- `pending`
- `sold`

The endpoint is marked with a security requirement in Swagger.

The API was tested using Playwright. A pet was created with the name `Lab11-Dina`, retrieved using GET, and deleted after verification.

The tests confirmed successful creation, retrieval, and deletion.

### POST /store/order

**Description:** Place an order for a pet.

**Request body:** Required, in `application/json` format.

The example request contains:
- `id` – order identifier
- `petId` – pet identifier
- `quantity` – ordered quantity
- `shipDate` – shipping date
- `status` – order status
- `complete` – completion flag

Documented responses:
- `200` – successful operation
- `400` – Invalid Order

The documentation does not clearly specify:
- Whether quantity must be greater than zero.
- Which status values are accepted by the server.
- Whether an empty JSON object should be rejected.
- Which conditions produce HTTP 400.

### GET /store/order/{orderId}

**Description:** Find purchase order by ID.

The documentation describes valid order IDs as integers between `1` and `10`.

Swagger UI prevents entering an `orderId` greater than `10`.

However, Playwright successfully retrieved order `1738462907`, returning HTTP 200 and the previously stored order.

This demonstrates a difference between the Swagger UI validation and the actual API behavior.

### Undocumented or ambiguous behavior

The documentation includes HTTP 400 – Invalid Order, but it does not clearly define all invalid order conditions.

During testing, the API accepted:
- An order with `quantity: -5`.
- An order with `quantity: 0`.
- An order with `status: "invalid_status"`.
- An empty JSON object `{}`.

All four requests returned HTTP 200.

These results suggest missing or unclear validation rules. Whether they are defects depends on the intended business requirements.

## 2. Test cases

| ID | Request | Input | Expected (docs / test hypothesis) | Actual | P/F |
|---|---|---|---|---|---|
| TC-01 | POST /store/order | ID 1738462907, quantity 2 | 200 – successful operation | 200, order created | P |
| TC-02* | GET /store/order/{orderId} | orderId = 1738462907 | Swagger UI restricts IDs to 1–10 | Blocked by Swagger UI; direct API returned 200 | F* |
| TC-03 | POST /store/order | ID 1738462908, quantity -5 | 400 – Invalid Order (business-rule hypothesis) | 200, negative quantity accepted | F |
| TC-04 | GET /store/order/{orderId} | orderId = 1738462908 | Retrieve the previously created order | 200, quantity -5 persisted | P |
| TC-05 | POST /store/order | ID 1738462909, quantity 0 | 400 – Invalid Order (business-rule hypothesis) | 200, quantity 0 accepted | F |
| TC-06 | POST /store/order | ID 1738462910, status "invalid_status" | 400 – Invalid Order (business-rule hypothesis) | 200, invalid status accepted | F |
| TC-07 | POST /store/order | Empty JSON body `{}` | 400 – Invalid Order (business-rule hypothesis) | 200, default values returned | F |
| TC-08* | POST /store/order | quantity = "two" | Integer required; invalid type should be rejected | Blocked by Swagger UI: "Value must be an integer" | P* |

**Notes:**

- **TC-02:** Swagger UI blocked the request before it reached the server because the order ID exceeded 10. The request was retested directly using Playwright and returned HTTP 200.
- **TC-03, TC-05, TC-06, TC-07:** The FAIL results are based on proposed business rules. The documentation does not explicitly define these inputs as invalid.
- **TC-08:** Swagger UI rejected the invalid data type before sending the request. This confirms client-side validation only. Direct API testing would be needed to confirm server-side validation.

### Questions for the team

1. Should the API reject orders where `quantity` is zero or negative?
2. Which values are allowed for the order `status` field?
3. Should an empty JSON object `{}` be accepted when creating an order?
4. Why does Swagger UI restrict `orderId` to values between 1 and 10, while the API allows retrieving orders with larger IDs?
5. Which validation errors should return HTTP 400 – Invalid Order?
6. Does the API validate field types independently of Swagger UI?

## 3. Bug report

### BUG-01: Order with negative quantity is accepted

**Endpoint:** POST https://petstore.swagger.io/v2/store/order

**Severity:** Medium (provisional; business-rule confirmation required)

**Description:**

The API accepts an order with a negative quantity and returns HTTP 200 instead of rejecting the request.

A negative quantity is not meaningful for a normal purchase order and may indicate missing server-side validation.

### Steps to reproduce

1. Open Swagger Petstore.
2. Expand `POST /store/order`.
3. Click `Try it out`.
4. Enter the JSON request below.
5. Click `Execute`.
6. Observe the response status and body.
7. Retrieve the order using GET to verify persistence.

### Request body

```json
{
  "id": 1738462908,
  "petId": 1,
  "quantity": -5,
  "shipDate": "2026-12-05T12:00:00.000Z",
  "status": "placed",
  "complete": false
}
```

### Expected result

Swagger documents the following response:

`400 – Invalid Order`

Under the proposed business rule that an order quantity must be positive, the API should reject the request with an appropriate client error.

The documentation does not explicitly state that negative quantities are invalid. This rule requires confirmation from the development team.

### Actual result

The API returned HTTP 200 – successful operation.

Response body:

```json
{
  "id": 1738462908,
  "petId": 1,
  "quantity": -5,
  "shipDate": "2026-12-05T12:00:00.000+0000",
  "status": "placed",
  "complete": false
}
```

### Persistence verification

A direct Playwright request was executed:

`GET https://petstore.swagger.io/v2/store/order/1738462908`

Result:

- HTTP status: `200`
- Order ID: `1738462908`
- Quantity: `-5`

The GET response confirmed that the order with a negative quantity could be retrieved after creation.

### Curl command

```bash
curl -X 'POST' \
  'https://petstore.swagger.io/v2/store/order' \
  -H 'accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{
    "id": 1738462908,
    "petId": 1,
    "quantity": -5,
    "shipDate": "2026-12-05T12:00:00.000Z",
    "status": "placed",
    "complete": false
  }'
```

### Impact

Accepting negative quantities may lead to:
- Incorrect purchase order records.
- Inconsistent inventory calculations.
- Incorrect reporting and business statistics.
- Problems in systems that depend on valid order quantities.

**Bug status:** Potential validation defect – requires business-rule confirmation.

## 4. Automation

### Testing environment

**Framework:** Playwright  
**Language:** TypeScript  
**API:** Swagger Petstore  
**Test file:** `tests/Robu-Dina-api.spec.ts`

### Automated test results

Six API tests were executed using Playwright.

| ID | Automated test | Result |
|---|---|---|
| AT-01 | an unknown pet returns 404 | PASS |
| AT-02 | create a pet and verify it exists | PASS |
| AT-03 | delete a pet and verify it returns 404 | PASS |
| AT-04 | GET order with ID greater than 10 | PASS |
| AT-05 | DOC-GAP: order ID greater than 10 should be rejected | FAIL (intentional) |
| AT-06 | find pets by status sold | PASS |

### Execution summary

```text
Running 6 tests using 1 worker

5 passed
1 failed

Total execution time: 7.6s
```

The intentionally failing test was:

`DOC-GAP: order ID greater than 10 should be rejected`

Playwright reported:

```text
Expected: 400
Received: 200
```

HTTP 400 was used as a test hypothesis. The confirmed documentation gap concerns the order ID range, not an explicitly documented HTTP 400 response for IDs greater than 10.

### Trace Viewer evidence

The Playwright Trace Viewer was used to inspect the failing DOC-GAP test.

**Request method:** GET

**Request URL:**

`https://petstore.swagger.io/v2/store/order/1738462907`

**Response status:** 200 OK

**Request duration:** 902 ms

**Response body:**

```json
{
  "id": 1738462907,
  "petId": 1,
  "quantity": 2,
  "shipDate": "2026-12-05T12:00:00.000+0000",
  "status": "placed",
  "complete": false
}
```

### Analysis

Swagger UI restricts the order ID to values between 1 and 10.

However, the actual API successfully retrieves an existing order with an ID greater than 10.

This inconsistency was confirmed by:
1. Creating the order through Swagger UI.
2. Attempting to retrieve it through Swagger UI.
3. Observing the client-side validation error.
4. Retrieving the same order using Playwright.
5. Inspecting the HTTP 200 response in Trace Viewer.

### Conclusion

The API testing laboratory demonstrated the importance of comparing API documentation with actual server behavior.

Manual testing identified ambiguous validation rules for order quantities, order statuses, and empty request bodies.

Playwright automated six API tests, with five passing and one intentionally failing to highlight a documentation inconsistency.

The results show that Swagger UI validation does not always represent the actual restrictions enforced by the server.
