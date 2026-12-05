# Lab 11 · API testing — Grunzu Maria-Beatricie · my id: 1808200688
## 1. The docs say
- POST /pet: required = the body (Pet object), and inside the Pet model the fields `name` and `photoUrls`, status ∈ {available, pending, sold}, responses listed = only 405 "Invalid input", lock = yes (petstore_auth: write:pets, read:pets)
- POST /store/order: types = id integer (int64), petId integer (int64), quantity integer (int32), shipDate string (date-time), status ∈ {placed, approved, delivered}, responses listed = = 200 "successful operation", 400 "Invalid Order", no lock
- GET /store/order/{orderId}: valid ids = integer IDs with value >= 1 and <= 10, other ids → will generate exceptions
- Something the docs do NOT say: 
    - POST /pet lists no success response at all (no 200), only the error 405, so the docs never say what a successful creation returns
    - POST /pet marks `name` and `photoUrls` as required, but does not say what happens if they are missing. The only error listed is 405 "Invalid input", but 405 normally means "Method Not Allowed"; for wrong or missing data the usual code is 400, which is not listed
    - POST /pet has a lock, but the docs do not say what happens without authorization (no 401 or 403 is listed)
    - POST /store/order requires a body, but no field inside the Order model is marked as required, so the docs do not say if an order without petId or quantity (or an empty body {}) is valid
    - POST /store/order gives no limits for `quantity`: it does not say if 0 or a negative number is allowed
    - POST /store/order does not say what "400 Invalid Order" covers: a status outside the list, a wrong type, a past shipDate, a petId that does not exist
    - GET /store/order/{orderId} says ids outside 1–10 "will generate exceptions" and lists 400 "Invalid ID supplied", which suggests they get 400, but it does not say so directly; an id like 11 could also be answered with 404 "Order not found"


## 2. Test cases
| ID   | Request                       | Input                                        | Expected (docs)                                                | Actual                                                               | P/F |
|------|-------------------------------|----------------------------------------------|----------------------------------------------------------------|----------------------------------------------------------------------|-----|
| T01  | POST /store/order             | my id, qty 2                                 | 200 + same body                                                | 200 + same body; GET /store/order/1808200688 returns the same order  | P   |
| T02  | POST /store/order             | quantity -5                                  | 400 "Invalid Order" (a negative quantity is not a valid order) | 200, the order is saved with quantity -5                             | **F**    |
| T03  | GET /pet/{petId}              | my id 1808200688, the pet is not created yet | 404 "Pet not found"                                            | 404, message "Pet not found"                                         | P   |
| T04  | POST /store/order             | status "teleported" (not in the list)        | 400 "Invalid Order" (status ∈ placed, approved, delivered)     | 200, the order is saved with status "teleported"                     | **F**    |
| T05* | POST /store/order             | quantity "two" (text instead of integer)     | 400 "Invalid Order" (quantity is integer)                      | blocked by Swagger UI: "Value must be an integer" (not sent)         | *   |
| T06* | POST /store/order             | shipDate "tomorrow" (not a date-time)        | 400 "Invalid Order" (shipDate is date-time)                    | blocked by Swagger UI: "Value must be a DateTime" (not sent)         | *   |
| T07  | POST /store/order             | empty body {}                                | 200 (no field in Order is marked as required)                  | 200, order created with a server id, petId 0, quantity 0             | P   |
| T08  | DELETE /store/order/{orderId} | my id, deleted a second time                 | 404 "Order not found"                                          | first delete 200, second delete 404 "Order Not Found"                | P   |
| T09  | POST /pet                     | my id, photoUrls [], no name                 | 405 "Invalid input" (name is required)                         | 200, the pet is saved without a name; GET /pet/1808200688 returns it | **F**   |
| T10  | POST /pet                     | id 1808200687, name "Simba", status "flying" | 405 "Invalid input" (status ∈ available, pending, sold)        | 200, the pet is saved with status "flying"                           | **F**    ||
## Questions for the team
- Is quantity 0 a valid order? The docs do not say. (The API accepts it: 200.)
- Is a negative quantity, for example -5, allowed? The docs give no limit. (The API accepts it: 200.)
- Is an empty order {} really valid? It is saved with petId 0 and quantity 0, which is not a real order
- Should an order for a pet that does not exist be accepted? The docs do not say; the API accepted an order with petId 1808200688 while GET /pet/1808200688 returned 404
- Why does POST /pet list 405 for "Invalid input"? 405 normally means "Method Not Allowed"; for wrong data the usual code is 400


## 3. Bug report
**Title**: POST /pet saves a pet without a name when the required field "name" is missing

**Request**: POST https://petstore.swagger.io/v2/pet

**Body sent**:
  {
  "id": 1808200688,
  "category": {
    "id": 0,
    "name": "string"
  },
  "photoUrls": [
    "string"
  ],
  "tags": [
    {
      "id": 0,
      "name": "string"
    }
  ],
  "status": "available"
}

**Expected**: the request is rejected and the pet is not saved, because "name" is a required field (docs: in the Pet model "name" is marked as required; the error listed for POST /pet is 405 "Invalid input")

**Actual**: 200 + response body 

**Proof it was saved**: GET https://petstore.swagger.io/v2/pet/1808200688 → 200 + the same response body

**Severity**: High, because the API does not check a required field and saves incomplete data permanently; every client that lists pets will show a pet with no name, and the store cannot tell which animal it is

**Evidence**: 
curl -X 'POST' \
  'https://petstore.swagger.io/v2/pet' \
  -H 'accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{
  "id": 1808200688,
  "category": {
    "id": 0,
    "name": "string"
  },
  "photoUrls": [
    "string"
  ],
  "tags": [
    {
      "id": 0,
      "name": "string"
    }
  ],
  "status": "available"
}'

## 4. Automation
- Tests: 6 · passed 5 · failed 1 (DOC-GAP: o comandă cu quantity ca text este respinsă cu 400)
- The red test matches: T05* (quantity "two", blocked by Swagger UI, sent from code)
- Trace: sent {"id":1808200692,"petId":1808200688,"quantity":"two","status":"placed","complete":false}, got 500 {"code":500,"type":"unknown","message":"something bad happened"}, took 556 ms