# Lab 11 · API testing — Guranda Vadim · my id: 1206200505
## 1. The docs say
- POST /pet: required = body, status ∈ {available, pending, sold}, responses listed = 405 (Invalid input), lock = yes.
- POST /store/order: types = id (int64), petId (int64), quantity (int32),
shipDate (date-time), status (string), complete (boolean), status ∈ {placed, approved, delivered}, responses listed = 200 (Successful operation), 400 (Invalid Order).
- GET /store/order/{orderId}: valid ids = [1, 10], other ids → exceptions.
- Something the docs do NOT say: The success response code for POST /pet is not specified.

## 2. Test cases

| ID | Request | Input | Expected (docs) | Actual | P/F |
|----|---------|-------|-----------------|--------|-----|
| T01 | POST /pet | id: 1206200505, name: FireEagle, status: available | Successful creation, documented response | 200 Undocumented | F |
| T02 | GET /pet/{petId} | id: 1206200505 | 200 + pet data | 200 + correct pet data | P |
| T03 | DELETE /pet/{petId} | Existing id: 1206200505 | Successful deletion, documented response | 200 Undocumented | F |
| T04 | DELETE /pet/{petId} | Deleted id: 1206200505 | 404 Pet not found | 404 | P |
| T05 | GET /pet/{petId} | Deleted id: 1206200505 | 404 Pet not found | 404 Pet not found | P |
| T06 | POST /store/order | id: 1206200506, quantity: 2 | 200 + order data | 200 + correct order data | P |
| T07 | POST /store/order | id: 1206200507, quantity: -7 | 400 Invalid Order (assumed business rule) | 200 + quantity: -7 | F |
| T08 | POST /store/order | id: 1206200508, status: cancelled | 400 Invalid Order | 200 + status: cancelled | F |
| T09 | POST /pet | id: 1206200509, missing name | 405 Invalid input | 200 Undocumented + pet without name | F |
| T10 | GET /store/order/{orderId} | orderId: -1 | 400 Invalid ID supplied | 404 Order not found | F |

## Questions for the team

- Is quantity 0 a valid order? The docs do not say.
- Should negative quantities be rejected?
- Why does the API accept order statuses outside the documented enum?
- Why can a pet be created without the required name field?
- Why are successful POST /pet and DELETE /pet responses undocumented?
- Should an invalid order ID return 400 or 404?

## 3. Bug reports

### BUG-01

Title: POST /pet returns an undocumented HTTP 200 response when creating a valid pet.

Request: POST https://petstore.swagger.io/v2/pet

Body sent:
```json
{
  "id": 1206200505,
  "category": {"id": 0, "name": "string"},
  "name": "FireEagle",
  "photoUrls": ["string"],
  "tags": [{"id": 0, "name": "string"}],
  "status": "available"
}
```

Expected: A documented successful response.
The docs list only "405 Invalid input".

Actual: 200 Undocumented, with the created pet
returned in the response body.

Proof it was saved:
GET /pet/1206200505 → 200 + FireEagle.

Severity: Low, because the operation succeeds,
but the API documentation is incomplete.

Evidence:
```bash
curl -X POST 'https://petstore.swagger.io/v2/pet' \
-H 'accept: application/json' \
-H 'Content-Type: application/json' \
-d '{"id":1206200505,"category":{"id":0,"name":"string"},"name":"FireEagle","photoUrls":["string"],"tags":[{"id":0,"name":"string"}],"status":"available"}'
```

### BUG-02

Title: DELETE /pet/{petId} returns an undocumented HTTP 200 response when deleting an existing pet.

Request: DELETE https://petstore.swagger.io/v2/pet/1206200505

Body sent: None.

Expected: A documented successful deletion response.
The docs list "400 Invalid ID supplied" and
"404 Pet not found".

Actual: 200 Undocumented.

Response body:
```json
{
  "code": 200,
  "type": "unknown",
  "message": "1206200505"
}
```

Proof of deletion:
GET /pet/1206200505 → 404 Pet not found.
Repeated DELETE → 404.

Severity: Low, because deletion works correctly,
but the successful response is undocumented.

Evidence:
```bash
curl -X DELETE \
'https://petstore.swagger.io/v2/pet/1206200505' \
-H 'accept: application/json'
```

### BUG-03

Title: POST /store/order accepts an order with a negative quantity.

Request: POST https://petstore.swagger.io/v2/store/order

Body sent:
```json
{
  "id": 1206200507,
  "petId": 1206200505,
  "quantity": -7,
  "shipDate": "2026-12-08T01:10:14.738Z",
  "status": "placed",
  "complete": false
}
```

Expected: 400 Invalid Order, assuming that an
order quantity must be positive.

Docs: "400 Invalid Order".
The minimum quantity is not explicitly specified.

Actual: 200 OK.

Response body:
```json
{
  "id": 1206200507,
  "petId": 1206200505,
  "quantity": -7,
  "shipDate": "2026-12-08T01:10:14.738+0000",
  "status": "placed",
  "complete": false
}
```

Proof it was saved:
POST returned the order with quantity -7.
Persistence through GET has not been verified.

Reproducibility:
The issue was reproduced with quantity -5
and order ID 1206200510.

Severity: High (proposed), because negative
quantities could affect inventory and order calculations.

Evidence:
```bash
curl -X POST \
'https://petstore.swagger.io/v2/store/order' \
-H 'accept: application/json' \
-H 'Content-Type: application/json' \
-d '{"id":1206200507,"petId":1206200505,"quantity":-7,"shipDate":"2026-12-08T01:10:14.738Z","status":"placed","complete":false}'
```

### BUG-04

Title: POST /store/order accepts a status outside the documented enum.

Request: POST https://petstore.swagger.io/v2/store/order

Body sent:
```json
{
  "id": 1206200508,
  "petId": 1206200505,
  "quantity": 2,
  "shipDate": "2026-12-08T01:10:14.738Z",
  "status": "cancelled",
  "complete": false
}
```

Expected: 400 Invalid Order.

Docs: The allowed status values are
"placed", "approved" and "delivered".

Actual: 200 OK.

Response body:
```json
{
  "id": 1206200508,
  "petId": 1206200505,
  "quantity": 2,
  "shipDate": "2026-12-08T01:10:14.738+0000",
  "status": "cancelled",
  "complete": false
}
```

Proof it was saved:
POST returned the order with status "cancelled".
Persistence through GET has not been verified.

Severity: Medium, because unsupported statuses
could affect order processing and state transitions.

Evidence:
```bash
curl -X POST \
'https://petstore.swagger.io/v2/store/order' \
-H 'accept: application/json' \
-H 'Content-Type: application/json' \
-d '{"id":1206200508,"petId":1206200505,"quantity":2,"shipDate":"2026-12-08T01:10:14.738Z","status":"cancelled","complete":false}'
```

### BUG-05

Title: POST /pet accepts a pet without the required name field.

Request: POST https://petstore.swagger.io/v2/pet

Body sent:
```json
{
  "id": 1206200509,
  "category": {"id": 0, "name": "string"},
  "photoUrls": ["string"],
  "tags": [{"id": 0, "name": "string"}],
  "status": "available"
}
```

Expected: 405 Invalid input.

Docs: The Pet model requires the name field.

Actual: 200 Undocumented.

Response body:
```json
{
  "id": 1206200509,
  "category": {"id": 0, "name": "string"},
  "photoUrls": ["string"],
  "tags": [{"id": 0, "name": "string"}],
  "status": "available"
}
```
Proof it was saved:
GET /pet/1206200509 → 200 OK.
The returned pet does not contain the required name field.

Severity: Medium, because missing required fields
could affect data integrity and pet identification.

Evidence:
```bash
curl -X POST 'https://petstore.swagger.io/v2/pet' \
-H 'accept: application/json' \
-H 'Content-Type: application/json' \
-d '{"id":1206200509,"category":{"id":0,"name":"string"},"photoUrls":["string"],"tags":[{"id":0,"name":"string"}],"status":"available"}'
```

### BUG-06

Title: GET /store/order/{orderId} returns 404 instead of 400 when a negative ID is supplied.

Request: GET https://petstore.swagger.io/v2/store/order/-1

Body sent: None.

Expected: 400 Invalid ID supplied.

Docs: Valid integer IDs must be between 1 and 10.
The documentation lists "400 Invalid ID supplied"
and "404 Order not found".

Actual: 404 Not Found.

Response body:
```json
{
  "code": 1,
  "type": "error",
  "message": "Order not found"
}
```

Proof:
Swagger UI rejects negative IDs through client-side
validation. However, sending the request directly
using curl returns 404 instead of the expected 400.

Proof it was saved: Not applicable.
The GET request does not create or modify data.

Severity: Low, because the server rejects the invalid
request, but does not distinguish between an invalid
ID and a nonexistent order as expected.

Evidence:
```bash
curl -i https://petstore.swagger.io/v2/store/order/-1
```