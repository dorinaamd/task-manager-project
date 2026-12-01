
# Lab 11 – API Testing
**Student:** Popusoi Violeta  
**Data:** 01.12.2026  
**API:** Swagger Petstore v2  
**Base URL:** https://petstore.swagger.io/v2  
**Test ID:** 1837462951

## 1. The docs say

### POST /pet
- Adaugă un animal în magazin.
- Corpul cererii este obligatoriu.
- Câmpurile `name` și `photoUrls` sunt obligatorii.
- Valorile documentate pentru `status`: `available`, `pending`, `sold`.
- Răspuns documentat: `405 – Invalid input`.

### POST /store/order
- Creează o comandă.
- Corpul cererii este obligatoriu.
- Câmpuri: `id`, `petId`, `quantity`, `shipDate`, `status`, `complete`.
- `quantity` trebuie să fie număr întreg.
- Răspunsuri documentate: `200 – successful operation`, `400 – Invalid Order`.

### GET /store/order/{orderId}
- Returnează o comandă după identificator.
- Documentația indică ID-uri valide între 1 și 10.
- Răspunsuri documentate: `200`, `400`, `404`.

### Ambiguități identificate
- `POST /pet` și `DELETE /pet/{petId}` returnează HTTP 200, deși acest cod nu apare în răspunsurile documentate.
- Nu este clar dacă API-ul trebuie să respingă întotdeauna câmpurile obligatorii lipsă sau dacă documentația trebuie modificată.

## 2. Test cases

| ID | Request | Input | Expected (docs) | Actual | P/F |
|---|---|---|---|---|---|
| TC-01 | POST /pet | Animal valid, ID 1837462951 | Animal creat | 200, animal returnat | PASS |
| TC-02 | GET /pet/1837462951 | ID existent | 200, animal găsit | 200, date corecte | PASS |
| TC-03 | DELETE /pet/1837462951 | ID existent | Animal șters | 200, mesaj cu ID | PASS |
| TC-04 | GET /pet/1837462951 | ID șters | 404, Pet not found | 404, Pet not found | PASS |
| TC-05 | POST /pet | Fără câmpul name | Date invalide, respingere | 200, obiect acceptat | FAIL |
| TC-06 | GET /pet/1837462952 | Animal fără name | Obiect invalid nu ar trebui să existe | 200, obiect fără name | FAIL |
| TC-07 | POST /pet | status: flying | Valoare invalidă, respingere | 200, valoare acceptată | FAIL |
| TC-08 | POST /store/order | Comandă validă, ID 1837462954 | 200, comandă creată | 200, date returnate | PASS |
| TC-09 | GET /store/order/1837462954 | ID peste 10 | ID în afara intervalului documentat | Blocat de Swagger UI* | BLOCKED |
| TC-10 | POST /store/order | quantity: "abc" | 400, Invalid Order | Blocat de Swagger UI* | BLOCKED |

*TC-09 și TC-10 nu au fost trimise către server. Swagger UI a blocat executarea înainte de trimitere. Aceste cazuri trebuie verificate direct prin Playwright.*

## Questions for the team

1. Câmpul `name` trebuie să fie obligatoriu și la nivelul serverului?
2. API-ul trebuie să respingă valorile `status` care nu apar în enumerarea Swagger?
3. De ce răspunsul 200 lipsește din documentația POST /pet și DELETE /pet/{petId}?
4. Restricția `orderId` între 1 și 10 trebuie aplicată și la nivelul API-ului?

## 3. Bug report

### BUG-01 – API-ul acceptă și salvează un animal fără câmpul obligatoriu name

**Endpoint:** POST /pet  
**Severitate propusă:** Medium  
**Tip:** Contract validation / Documentation mismatch

**Pași de reproducere:**
1. Deschidem Swagger Petstore.
2. Executăm POST /pet.
3. Trimitem un obiect fără câmpul `name`.
4. Verificăm răspunsul.
5. Executăm GET /pet/1837462952.

**Request body:**

```json
{
  "id": 1837462952,
  "photoUrls": [],
  "status": "available"
}
```

**Rezultat așteptat:**

Conform modelului Swagger, `name` este obligatoriu. Cererea ar trebui respinsă ca invalidă. Documentația POST /pet listează răspunsul `405 – Invalid input`.

**Rezultat obținut:**

POST /pet a returnat HTTP 200, fără câmpul `name`.

GET /pet/1837462952 a returnat tot HTTP 200:

```json
{
  "id": 1837462952,
  "photoUrls": [],
  "tags": [],
  "status": "available"
}
```

**Impact:**

API-ul permite păstrarea unor date care nu respectă schema documentată. Aplicațiile client care se bazează pe existența câmpului `name` pot întâmpina probleme.

**Concluzie:**

Trebuie clarificat dacă serverul trebuie să valideze câmpul obligatoriu sau dacă documentația trebuie actualizată.

## 4. Automation

**Framework:** Playwright 1.65.1  
**API:** Swagger Petstore v2  
**Test file:** `tests/popusoi-violeta-api.spec.ts`

### Automated test results

| Test | Description | Result |
|---|---|---|
| API-01 | GET pentru un animal inexistent returnează 404 | PASS |
| API-02 | Crearea și citirea unui animal valid | PASS |
| API-03 | Citirea unui animal după ștergere returnează 404 | PASS |
| API-04 | Crearea și citirea unei comenzi valide | PASS |
| API-05 | Căutarea animalelor cu status sold | PASS |
| DOC-GAP | POST /pet fără câmpul obligatoriu name | FAIL (expected) |

### Execution

Command:

`npx.cmd playwright test tests/popusoi-violeta-api.spec.ts --reporter=list --workers=1`

Results:
- Total: 6 tests
- Passed: 5
- Failed: 1 (intentional DOC-GAP)
- Duration: 6.8 seconds

### DOC-GAP evidence

The Swagger documentation marks `name` as a required field
and documents `405 - Invalid input`.

The automated test sent POST /pet without `name`.

**Expected HTTP status:** 405  
**Actual HTTP status:** 200

Playwright reported:

`Expected: 405`  
`Received: 200`

This confirms the documentation/implementation mismatch
observed during manual testing.

### Swagger UI limitations

TC-09 was blocked by Swagger UI because the order ID
was greater than 10.

The automated test API-04 successfully created and retrieved
an order with a larger ID, demonstrating that the backend
accepts this value despite the Swagger UI restriction.

TC-10 was blocked by Swagger UI because `quantity` was a
string instead of an integer. Its backend behavior has not
yet been verified through automation.

### UI testing vs API testing

In Lab 10, UI tests checked application behavior through
the browser interface.

In Lab 11, API tests sent HTTP requests directly to the
backend without interacting with the Swagger UI.

API testing also allowed verification of requests that
Swagger UI restricted.

### Assertion testing

Two assertions were intentionally modified in API-01 to verify
that Playwright correctly detects test failures.

1. HTTP status assertion:
   - Expected (intentionally incorrect): 200
   - Actual: 404
   - Result: FAIL, correctly detected by Playwright.

2. Response body assertion:
   - Expected (intentionally incorrect): "Animal gasit"
   - Actual: "Pet not found"
   - Result: FAIL, correctly detected by Playwright.

Both assertions were restored to their correct values.

### HTML report

The final Playwright HTML report was generated and opened
successfully at http://localhost:9323.

Final execution:
- Total: 6 tests
- Passed: 5
- Failed: 1 (intentional DOC-GAP)
- Duration: 6.0 seconds

The DOC-GAP failure confirms that POST /pet accepts a request
without the required name field, returning HTTP 200 instead
of the documented HTTP 405.
