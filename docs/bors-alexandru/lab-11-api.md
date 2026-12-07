# Lab 11 · API testing — Bors Alexandru · my id: 1020072004

## 1. The docs say

- **POST /pet**
    - **Parameters**: `body` (Pet object) is required
    - **Required fields in Pet**: `name`, `photoUrls`
    - `status` ∈ {*available*, *pending*, *sold*}
    - **Responses listed:** 405 Invalid input (no 200 listed)
    - **Lock 🔒:** yes, needs an auth token (`petstore_auth`)
    - **Not said:** the success code (200) and what the body looks like on bad input
- **POST /store/order**
    - **Parameters:** `body` (Order object) is required
    - **Required fields in Order:** none
    - **Field types:**
        - `id`: integer (int64)
        - `petId`: integer (int64)
        - `quantity`: integer (int32)
        - `shipDate`: string (date-time)
        - `status`: string (enum)
        - `complete`: boolean
    - `status` ∈ {placed, approved, delivered}
    - **Responses listed:** 200, 400 Invalid Order
    - **Not said:** which ids are valid, limits for other values (e.g. quantity)
- **GET /store/order/{orderId}**
    - **Parameters:** `orderId` (int64, in path) is required
    - **Valid ids:** 1..10 ("Other values will generate exceptions")
    - **Responses listed:** 200, 400 Invalid ID supplied, 404 Order not found
- **Something the docs do NOT say**
    - POST /store/order accepts any id (e.g. `1020072004`), but GET /store/order only promises to answer ids 1..10. How is an order with any other id supposed to be read back? (see T06)
    - DELETE /pet/{petId} shows a lock and an api_key header, but the delete works without any key. (Automatic Testing)

## 2. Test cases

⭐ = blocked by Swagger UI, the request was never sent. To be sent from code in Step 8.

| ID  | Request | Input | Expected (docs) | Actual | P/F |
|-----|---------|-------|-----------------|--------|-----|
| T01 | GET /pet/{petId} | petId = `1020072004` (not created yet) | 404 "Pet not found" | 404, `{"code":1,"type":"error","message":"Pet not found"}` | P |
| T02 | POST /pet | default example body with `"id": 1020072004`, `"name": "doggie_Alex"`, `"status": "available"` | 200 + same object (docs list no 200, only 405) | 200 + same object back | P |
| T03 | GET /pet/{petId} | petId = `1020072004` (after T02) | 200 + the pet created in T02 | 200 + same pet (`"name": "doggie_Alex"`, `"status": "available"`) | P |
| T04 | DELETE /pet/{petId}, then GET /pet/{petId} | petId = `1020072004` | DELETE: success (no success code listed in the docs); GET: 404 "Pet not found" | DELETE: 200, `{"code":200,"type":"unknown","message":"1020072004"}`; GET: 404, `{"code":1,"type":"error","message":"Pet not found"}` | P |
| T05 | POST /store/order | `{"id":1020072004,"petId":1020072004,"quantity":2,"shipDate":"2026-12-10T10:00:00.000Z","status":"placed","complete":false}` | 200 + same object | 200 + same object; `shipDate` comes back as `2026-12-10T10:00:00.000+0000` (same time, different format) | P |
| T06 ⭐ | GET /store/order/{orderId} | orderId = `1020072004` (after T05; docs say valid ids are 1..10) | 400 Invalid ID supplied | Blocked by Swagger UI: "For 'orderId': Value must be less than or equal to 10." | |
| T07 | POST /store/order | same as T05 but `"quantity": 0` | 400 Invalid Order | 200, order saved with `"quantity": 0` | ? |
| T08 | POST /store/order | same as T05 but `"quantity": -5` | 400 Invalid Order | 200, order saved with `"quantity": -5` | F |
| T09 | POST /store/order | same as T05 but `"status": "shipped"` | 400 Invalid Order | 200, order saved with `"status": "shipped"` | F |
| T10 ⭐ | POST /store/order | same as T05 but `"quantity": "two"` | 400 Invalid Order | Blocked by Swagger UI: "For 'body' at path 'quantity': Value must be an integer." | |
| T11 ⭐ | POST /store/order | same as T05 but `"shipDate": "tomorrow"` | 400 Invalid Order | Blocked by Swagger UI: "For 'body' at path 'shipDate': Value must be a DateTime." | |
| T12 | POST /store/order | empty body `{}` | 400 Invalid Order | 200, order created with a server-generated id, `"petId": 0`, `"quantity": 0`, `"complete": false` (id shown as `9223372000001082000`, rounded by the browser) | F |
| T13 | DELETE /store/order/{orderId} | orderId = `1020072004` (first delete) | Success (no success code listed in the docs), probably the order or its id back | 200, `{"code":200,"type":"unknown","message":"1020072004"}` | P |
| T14 | DELETE /store/order/{orderId} | orderId = `1020072004` (second delete) | 404 Order not found | 404, `{"code":404,"type":"unknown","message":"Order Not Found"}` | P |
| T15 | POST /pet | `{"id":1020072005}` (no `name` or `photoUrls`) | 405 Invalid input | 200, pet saved without `name` (server fills `photoUrls` with `[]`): `{"id":1020072005,"photoUrls":[],"tags":[]}` | F |

## Questions for the team

- Is an order with `quantity` 0 valid? The docs do not say. (T07)
- POST /store/order accepts any id, but GET /store/order only promises ids 1..10. How should an order with id `1020072004` be read back? (T06)

## 3. Bug report

**Title:** POST /pet returns 200 and saves the pet when the required fields `name` and `photoUrls` are missing

**Found in:** T15

**Request:** `POST https://petstore.swagger.io/v2/pet`

**Body sent:**

```json
{
  "id": 1020072005
}
```

**Expected:** 405 Invalid input, and nothing saved. The Pet model marks `name` and `photoUrls` as required (red star), and the only response the docs list for this endpoint is "405 Invalid input".

**Actual:** 200, and the pet is saved. The server fills in `photoUrls` and `tags` as empty lists by itself, but the pet still has no `name`:

```json
{
  "id": 1020072005,
  "photoUrls": [],
  "tags": []
}
```

**Proof it was saved:** `GET https://petstore.swagger.io/v2/pet/1020072005` → 200, `{"id":1020072005,"photoUrls":[],"tags":[]}`

**Severity:** High. The API stores invalid data instead of rejecting it, so every client that lists pets now receives a pet with no name: a shop page shows an empty entry, and code that expects `name` to exist (e.g. `pet.name.toUpperCase()`) crashes.

**Evidence:** the curl command from Swagger:

```bash
curl -X 'POST' \
  'https://petstore.swagger.io/v2/pet' \
  -H 'accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{
  "id": 1020072005
}'
```


## 4. Automation

- **Tests:** 8 · passed 7 · failed 1 (`DOC-GAP: T15 - a pet without the required name is rejected with 405`)
    - T06 and T08 are known bugs marked with `test.fail()`: they count as passed while the bug exists.
- **The red test matches:** T15 in the table and the bug report in section 3
- **Trace of the red test (Network tab):**
    - **Sent:** `POST https://petstore.swagger.io/v2/pet` with body `{"id": 1020072010}`
    - **Got:** `200 OK` with body `{"id": 1020072010, "photoUrls": [], "tags": []}` (docs expect 405 Invalid input)
    - **Took:** 847 ms
    - **Compared with a UI test from Lab 10:** API tests usually take well under a second, because nothing has to load in a browser, while UI tests take several seconds.
