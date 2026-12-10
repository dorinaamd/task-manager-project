# Lab 11 · API testing — Mihai Verejan · my id: 1012202645

## 1. Test cases

| ID   | Request                    | Input                       | Expected (docs)       | Actual                                  | P/F |
|------|----------------------------|-----------------------------|-----------------------|-----------------------------------------|-----|
| T01  | POST /store/order, GET it  | my id, qty 2, status placed | 200 + same body       | 200 + same body; GET returns it         | P   |
| T02  | POST /store/order          | quantity 0                  | not stated            | 200, saved with quantity 0              | —   |
| T03  | POST /store/order, GET it  | quantity -5                 | not stated            | 200, saved with quantity -5             | —   |
| T04  | POST /store/order          | status "lost"               | 400 Invalid Order     | 200, saved with status "lost"           | F   |
| T05  | POST /store/order          | quantity "two"              | 400 Invalid Order     | 500 "something bad happened"            | F   |
| T06  | POST /store/order          | shipDate "tomorrow"         | 400 Invalid Order     | 500 "something bad happened"            | F   |
| T07  | POST /store/order          | empty body `{}`             | not stated            | 200, saved with id 2^63−1, petId 0      | —   |
| T08  | DELETE /store/order ×2     | my order id                 | 200, then 404         | 200, then 404 "Order Not Found"         | P   |
| T09  | GET /store/order/{orderId} | my 10-digit id              | 400 Invalid ID        | 200, returns my order                   | F   |
| T10  | POST /pet, GET it          | no `name`                   | 405 Invalid input     | 200, nameless pet saved                 | F   |
| T11  | POST /pet, GET it          | status "flying"             | 405 Invalid input     | 200, saved with status "flying"         | F   |
| T12  | POST /pet                  | no auth token               | 401 / 403             | 200, pet created                        | F   |
| T13  | POST /store/order          | malformed JSON              | 400 Invalid Order     | 400 "bad input"                         | P   |



## 2. Bug report

**Title:** POST /pet saves a pet with no `name` (required field) and returns 200

**Request:** `POST https://petstore.swagger.io/v2/pet`

**Body sent:**
```json
{ "id": 1012202651, "photoUrls": [], "status": "available" }
```

**Expected:** 405. The Pet model marks `name` as required, and the only response the docs list for POST /pet is "405 Invalid input".

**Actual:** 200, body `{"id":1012202651,"photoUrls":[],"tags":[],"status":"available"}`

**Proof it was saved:** `GET /pet/1012202651` → 200, same body with no `name`.

**Severity:** Major, because the required-field rule is not enforced. Any client can store nameless pets, and every screen that shows a pet name will break on them. The same endpoint also accepts an invalid `status` (T11).

**Evidence:**
```bash
curl -X POST 'https://petstore.swagger.io/v2/pet' \
  -H 'Content-Type: application/json' \
  -d '{ "id": 1012202651, "photoUrls": [], "status": "available" }'
curl 'https://petstore.swagger.io/v2/pet/1012202651'
```
