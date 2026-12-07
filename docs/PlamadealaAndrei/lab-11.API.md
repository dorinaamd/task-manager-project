Lab 11 - Plamadeala Andrei - my id: 4032006040

**Step1**

- **POST `/pet`:** required = `name`, `photoUrls`; `status` ∈ `{available, pending, sold}`; responses listed = only `405 Invalid input` (no `200` listed); lock = **da** (`petstore_auth` OAuth2: `write:pets`, `read:pets`).
- **POST `/store/order`:** types = `id` (`int64`), `petId` (`int64`), `quantity` (`int32`), `shipDate` (`string`, `date-time`), `status` (`string`), `complete` (`boolean`); **nu sunt fielduri necesare** `Order`; `status` ∈ `{placed, approved, delivered}`; responses listed = `200 successful operation`, `400 Invalid Order`; lock = **nu**.
- **GET `/store/order/{orderId}`:** valid ids = Is uri integer cu valoarea `>= 1` and `<= 10`; responses listed = `200 successful operation`, `400 Invalid ID supplied`, `404 Order not found`.
- **Something the docs do NOT say:** `POST /pet` nu are un `200` raspuns de succes.

**STEP2**:

| ID | Request | Input | Expected (docs) | Actual | P/F |
|---|---|---|---|---|---|
| T01 | POST /store/order | my id, qty 2 | 200 + same body | 200 | P |
| T02 | POST /store/order | quantity 0 | 400  | 200 | F |
| T03 | POST /store/order | quantity -1 | 400 | 200 | F |
| T04 | POST /store/order | quantity "five" | 400 | 400 | P |
| T05 | POST /store/order | shipDate "tomorrow" | 400 | 400 | P |
| T06 | POST /store/order | empty body {} | 400 | 200 | F |
| T07 | GET /store/order/{orderId} | 10-digit id | 200 | 400 | F |
| T08 | DELETE /store/order/{orderId} | delete same order twice | 404 | 404 | P |

**STEP3**:

GET /store/order/{orderId} intoarce HTTP 400 pentru un ID de 10 caractere

GET https://petstore.swagger.io/v2/store/order/4032006040

Input: `orderId = 4032006040`

Expected: HTTP 200 – apiul accepta idurile in intervalul [1;10]

Actual: HTTP 400 - apiul nu a acceptat idul cu 10 cifre (4032006040)
For 'orderId': Value must be less than or equal to 10

Message: Please correct the following validation errors and try again.
For 'orderId': Value must be less than or equal to 10.

Severity - Inalt