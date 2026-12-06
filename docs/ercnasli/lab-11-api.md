# Lab 11 · API testing — Ercnasli · my id: 1150320057

## 1. The docs say
- POST /pet: required = name, photoUrls, status ∈ {available, pending, sold}, responses = 200, 405, lock = no
- POST /store/order: types = id: integer, quantity: integer, shipDate: date-time, status ∈ {placed, approved, delivered}, responses = 200, 400 Invalid Order
- GET /store/order/{orderId}: valid ids = 1 to 10 (docs say), other ids → 400 Invalid ID supplied or 404 Order not found
- Something the docs do NOT say: The docs do not say if `quantity` can be negative or if `status` can be arbitrary text.

## 2. Test cases

| ID  | Request | Input | Expected (docs) | Actual | P/F |
|-----|---------|-------|-----------------|--------|-----|
| T01 | POST /pet | my id, name, valid status | 200 OK | 200 OK | P |
| T02 | POST /store/order | quantity: 0 | 200 OK (?) | 200 OK | P |
| T03 | POST /store/order | quantity: -5 | 400 Bad Request (?) | 200 OK | F |
| T04 | POST /store/order | status: "invalid_status" | 400 Bad Request | 200 OK | F |
| T05 | POST /store/order | quantity: "two" (string) | 400 Bad Request | Blocked by Swagger UI  | - |
| T06 | POST /store/order | shipDate: "tomorrow" | 400 Bad Request | Blocked by Swagger UI  | - |
| T07 | POST /store/order | empty body {} | 400 Bad Request | 200 OK (created empty order) | F |
| T08 | DELETE /pet/{petId} | already deleted id | 404 Not Found | 404 Not Found | P |
| T09 | POST /pet | no name field | 405 Invalid input | 405 Invalid input | P |

## Questions for the team
- Is `quantity: 0` a valid order? The docs do not say.
- API accepts negative quantity and empty order bodies, which is a critical bug.
- API accepts invalid statuses (e.g., "invalid_status").

## 3. Bug report

**Title:** [POST /store/order] System accepts negative quantity (-5) and empty bodies ({})
**Request:** POST https://petstore.swagger.io/v2/store/order
**Body sent:**
  {
    "id": 1150320057,
    "petId": 0,
    "quantity": -5,
    "shipDate": "2026-12-06T14:30:57.700Z",
    "status": "placed",
    "complete": true
  }
**Expected:** 400 Bad Request (A negative quantity should not be valid)
**Actual:** 200 OK + Response body with the negative quantity saved.
**Proof it was saved:** GET /store/order/1150320057 returns the same record with quantity: -5
**Severity:** High, because it allows users to place orders with negative quantities, which can corrupt the database.
**Evidence:** Swagger UI curl command.