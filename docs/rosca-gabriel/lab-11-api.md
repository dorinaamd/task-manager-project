Lab 11 - my id: 6032006666

**STEP2**:

POST /pet:
Required - name, photoUrls
Status - string (available, pending, sold)
Responses - application/json, application/xml
*No lock?

POST /store/order:
Field types: id, petId, quanitity - integer, shipDate, status - string, complete - boolean
Status - place, approved, delivered
400 - Invalid order, serverul a primit cererea, dar datele comenzii sunt invalide

GET /store/order/{orderId}:
IDs between 1 and 10, other values will generate exceptions

**STEP3**:

1. GET /pet/{petId}
curl -X 'GET' \
  'https://petstore.swagger.io/v2/pet/06032006' \
  -H 'accept: application/json'
  Code: 404, pet not found

2. POST /pet
id - 6032006666
name - Kitty
Code: 200

3. GET /pet/{petId}
id - 6032006666
curl -X 'GET' \
  'https://petstore.swagger.io/v2/pet/6032006666' \
  -H 'accept: application/json'
Code: 200, Kitty

4. DELETE /pet/{petId}
curl -X 'DELETE' \
  'https://petstore.swagger.io/v2/pet/6032006666' \
  -H 'accept: application/json'
Code: 200

5. GET once more
No result

**STEP4**:

| ID | Request | Input | Expected (docs) | Actual | P/F |
|---|---|---|---|---|---|
| T01 | POST /store/order | my id, qty 2 | 200 + same body | 200 | P |
| T02 | POST /store/order | quantity 0 | 400  | 200 | F |
| T03 | POST /store/order | quantity -5 | 400 | 200 | F |
| T04 | POST /store/order | invalid status | 400 | 200 | F |
| T05 | POST /store/order | quantity "two" | 400 | 400 | P |
| T06 | POST /store/order | shipDate "tomorrow" | 400 | 400 | P |
| T07 | POST /store/order | empty body {} | 400 | 200 | F |
| T08 | DELETE /store/order/{orderId} | delete same order twice | 404 | 404 | P |
| T09 | POST /pet | pet without name | 405 | 200 | F |
| T10 | GET /store/order/{orderId} | 10-digit id | 200 | 400 | F |

Questions for the team

- Is quantity 0 a valid order? The docs do not say.
- Shouldn't be

**STEP5**:

GET /store/order/{orderId} returns HTTP 400 for a 10-digit order ID

GET https://petstore.swagger.io/v2/store/order/6032006666

Input: `orderId = 6032006666`

Expected: HTTP 200 – apiul accepta idurile in intervalul [1;10]

Actual: HTTP 400 - apiul nu a acceptat idul cu 10 cifre (6032006666)

Message: Please correct the following validation errors and try again.
For 'orderId': Value must be less than or equal to 10.

Severity - Inalt

*nu este curl command sau response body in cazul dat

**PASUL6**:

  ✓  1 tests\rosca-gabriel-api.spec.ts:5:1 › an unknown pet returns 404 (1.3s)

  1 passed (2.4s)

**PASUL 6B**:

  1 failed
    tests\rosca-gabriel-api.spec.ts:5:1 › an unknown pet returns 200 ───────────────────────────────

 1 failed
    tests\rosca-gabriel-api.spec.ts:5:1 › an unknown pet returns 404 ───────────────────────────────

**PASUL 7**:

  ✓  2 tests\rosca-gabriel-api.spec.ts:18:1 › my pet can be created and read back (988ms)

  2 passed (2.9s)

    ✓  1 tests\rosca-gabriel-api.spec.ts:5:1 › an unknown pet returns 404 (663ms)
  ✓  2 tests\rosca-gabriel-api.spec.ts:18:1 › my pet can be created and read back (899ms)
  ✓  3 tests\rosca-gabriel-api.spec.ts:43:1 › my pet is gone after delete (918ms)

  3 passed (3.6s)

  **PASUL 8**:

  Aleg T05, T06 pentru cele care functioneaza, din tabel
  si T10 pentru failed

    1 failed
    tests\rosca-gabriel-api.spec.ts:96:1 › DOC-GAP T10 - GET order with 10-digit ID ────────────────
  5 passed (6.2s)

  **PASUL 9**:
 Raport generat

  