ID: 2405200555
- POST /pet: required = name, photoUrls, status ∈ {available, pending, sold}, responses listed= 405, lock=unlocked
- POST /Store/order: types= integer,string,boolean, status ∈ {placed, approved, delivered}, responses listed = 200,400 
- GET /stotre/order/{orderId}: valid ids = value>= 1 and <=10, other ids= Other values will generate exceptions
- Something the docs do Not says: Nu este clar dacă `DELETE` pe o resursă inexistentă trebuie să întoarcă `404` sau `200`/`400`.

## 2. Test cases
| ID  | Request              | Input             | Expected (docs) | Actual       | P/F |
|-----|----------------------|-------------------|-----------------|--------------|-----|
| T01 | POST /store/order    | my id, qty 2      | 200 + same body | 200          | P   |
| T02 | POST /store/order    | quantity -5       | 400             | 200          | F   |
| T03 | POST /store/order    | Empty body `{}    |`400` Invalid Order| 200        | F   |
| T04 | POST /store/order    | quantity two      | 400            | 400           | P   |
| T05 | POST/store/order     | shipDate tomorrow | 400            |400            | P   |
| T08 | DELETE /store/order/{orderId} | delete same order twice | 404 | 404      |   P  | 
| T09 | POST /pet             | pet without name | 405            | 200           |  F  |
| T10 | GET /store/order/{orderId} | 10-digit id | 200            | 400            |   F|

## 3. Bug report
**Title:** POST /store/order accepts empty request body (`{}`) with HTTP 200 instead of returning 400 Invalid Order
**Request:** POST https://petstore.swagger.io/v2/store/order
**Body sent:**
  {}
**Expected:** `400 Invalid Order` (docs: `"Invalid Order"` — o cerere fără câmpurile obligatorii/valide ale comenzii ar trebui respinsă cu `400`, nu acceptată ca comandă validă).
**Actual:** `200` OK și un response body JSON care reprezintă o comandă creată/salvată (cu `id` generat/implicit, `quantity: 0`, `complete: false` etc., în funcție de răspunsul exact al serverului).
**Proof it was saved:** `GET https://petstore.swagger.io/v2/store/order/<id_din_raspuns>` → întoarce `200` cu obiectul comenzii salvate.
**Severity:** Medium — permite crearea și salvarea unor comenzi incomplete/goale pe baza unui payload vid `{}`, ceea ce poate produce înregistrări orfane sau inconsistente în fluxul de comenzi.
**Evidence:**
```bash
curl -X 'POST' \
  '[https://petstore.swagger.io/v2/store/order](https://petstore.swagger.io/v2/store/order)' \
  -H 'accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{}'

  ## 4. Automation
- Tests: 6 · passed 5 · failed 1 (DOC-GAP POST /store/order with empty body should return 400 per docs)
- The red test matches: T03 / Bug report din Secțiunea 3
- Trace: sent `{}`, got status `200` with JSON body, took `~...` ms (mai rapid decât un test UI din Lab 10 care deschide browserul și interacționează cu pagina). 