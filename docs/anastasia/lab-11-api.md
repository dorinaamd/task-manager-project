# Lab 11 · API testing — Anastasia · my id: 1251220065

## 1. The docs say
- POST /pet: required = id, name, photoUrls; status = available/pending/sold
- POST /store/order: quantity = integer; status = placed/approved/delivered
- GET /store/order/{orderId}: valid ids = 1..10; other ids → 404 Invalid ID
- Something the docs do NOT say: what happens if quantity is negative

## 2. Test cases

| ID  | Request | Input | Expected (docs) | Actual | P/F |
|-----|---------|-------|-----------------|--------|-----|
| T01 | POST /store/order | valid order, qty 2 | 200 + order saved | 200 + saved | P |
| T02 | POST /store/order | quantity: -5 | 400 Bad Request | 200 OK (saved!) | F |
| T03 | POST /store/order | quantity: "two" | 400 Bad Request | 200 OK (saved) | F |
| T04 | POST /store/order | empty body {} | 400 Bad Request | 200 OK (id: 0) | F |
| T05 | POST /store/order | status: "unknown" | 200 or 400 | 200 OK | P |
| T06 | DELETE /store/order | delete twice | 404 on second | 200 on second | F |
| T07 | POST /pet | no name | 400 Bad Request | 200 (saved without name) | F |
| T08 | GET /store/order | unknown id 999 | 404 Invalid ID | 404 Invalid ID | P |
| T09 | POST /store/order | shipDate: "tomorrow" | 400 Bad Request | 200 OK | F |

## Questions for the team
- Is quantity 0 a valid order? The docs do not say.
- Should DELETE return 200 if the item doesn't exist? The docs say 404 for invalid ID.

## 3. Bug report
**Title:** POST /store/order accepts negative quantity without validation
**Request:** POST https://petstore.swagger.io/v2/store/order
**Body sent:**
{ "id": 1251220065, "petId": 1, "quantity": -5, "status": "placed" }
**Expected:** 400 Bad Request (quantity must be positive integer)
**Actual:** 200 OK, order saved with quantity -5
**Proof it was saved:** GET /store/order/1251220065 → returns order with -5
**Severity:** High, because it corrupts inventory data
**Evidence:** Curl: `curl -X POST "https://petstore.swagger.io/v2/store/order" -H "Content-Type: application/json" -d '{"id":1251220065,"petId":1,"quantity":-5,"status":"placed"}'`