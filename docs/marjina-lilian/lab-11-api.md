# Laboratorul 11 – Testarea API cu Swagger si Playwright

**Student:** Marjina Lilian
**Grupa:** INFa-241
**API:** Swagger Petstore
**ID individual:** 1928473625

## 1. Analiza documentatiei API

### POST /pet

- Scop: adaugarea unui animal nou.
- Corpul cererii: obiect Pet.
- Campuri obligatorii: name si photoUrls.
- Status: string.
- Valori permise: available, pending, sold.
- Raspuns documentat: 405 - Invalid input.
- Autorizare: endpoint-ul are simbolul lacatului.
- Documentatia nu specifica raspunsul pentru crearea cu succes.

### POST /store/order

- Scop: crearea unei comenzi pentru un animal.
- Corpul cererii: obiect Order.
- id: integer (int64).
- petId: integer (int64).
- quantity: integer (int32).
- shipDate: string (date-time).
- status: placed, approved, delivered.
- complete: boolean.
- 200 - Successful operation.
- 400 - Invalid Order.
- Documentatia nu precizeaza valoarea minima pentru quantity.
- Documentatia nu explica exact ce conditii determina eroarea 400.

### GET /store/order/{orderId}

- Scop: identificarea unei comenzi dupa ID.
- Parametru obligatoriu: orderId.
- Tipul parametrului: integer (int64).
- Interval documentat pentru ID: 1-10.
- 200 - Successful operation.
- 400 - Invalid ID supplied.
- 404 - Order not found.
- Autorizare: nu este indicata.
- Descrierea parametrului mentioneaza ID-ul animalului,
  desi endpoint-ul cauta o comanda.
- Documentatia nu precizeaza exact ce eroare se
  returneaza pentru ID-urile din afara intervalului.


## 2. Testarea initiala a API-ului

| Operatiune | Asteptat | Obtinut | Verdict |
|---|---|---|---|
| GET inainte de creare | 404 | 404 | PASS |
| POST - creare animal | 200 | 200 | PASS |
| GET dupa creare | 200 | 200 | PASS |
| DELETE animal | 200 | 200 | PASS |
| GET dupa stergere | 404 | 404 | PASS |

## 3. Testarea manuala

| Nr. | Endpoint | Caz de testare | Asteptat | Obtinut | Verdict |
|---|---|---|---|---|---|
| 1 | POST /store/order | Comanda valida | 200 | 200 | PASS |
| 2 | GET /store/order/{orderId} | ID mai mare de 10 | 400/404 | Blocat in UI | BLOCKED * |
| 3 | POST /store/order | Status invalid | 400 | 200 | FAIL |
| 4 | POST /pet | Lipsa campului name | 405 | 200 | FAIL |
| 5 | GET /pet/{petId} | Verificarea animalului fara nume | 404 | 200 | FAIL |
| 6 | DELETE /pet/{petId} | Stergerea animalului | 200 | 200 | PASS |
| 7 | DELETE /pet/{petId} | Stergere repetata | 404 | 404 | PASS |
| 8 | POST /store/order | quantity = "two" | 400 | Blocat in UI | BLOCKED * |

- Total cazuri: 8
- PASS: 3
- FAIL: 3
- BLOCKED: 2

* Cazurile blocate de Swagger UI nu au fost transmise
serverului si nu au un cod HTTP real.

### Intrebari privind documentatia

- Care este valoarea minima permisa pentru quantity?
- Este obligatoriu ca petId sa identifice un animal existent?
- De ce raspunsul 200 pentru POST /pet nu este documentat?
- De ce POST /store/order permite crearea unei comenzi
  cu ID mai mare de 10, dar Swagger UI blocheaza cautarea?

## 4. Raportul defectului

**ID:** BUG-API-01

**Titlu:** API-ul permite salvarea unui animal fara nume.

**Endpoint:** POST /pet

**Severitate:** Major

**Prioritate:** High

**Mediu:** Swagger Petstore API v2

### Pasi de reproducere

1. Se acceseaza endpoint-ul POST /pet.
2. Se introduce un obiect Pet fara campul name.
3. Se executa cererea.
4. Se verifica raspunsul serverului.
5. Se executa GET /pet/1928473625.

### Cererea cURL

```bash
curl -X 'POST' \
  'https://petstore.swagger.io/v2/pet' \
  -H 'accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{
  "id": 1928473625,
  "photoUrls": [
    "https://example.com/dog.jpg"
  ],
  "status": "available"
}'
```

### Rezultat asteptat

Conform documentatiei Swagger, campul name este obligatoriu.
Cererea trebuie respinsa cu HTTP 405 - Invalid input.

### Rezultat obtinut

Serverul returneaza HTTP 200 si accepta obiectul fara name.

Cererea GET /pet/1928473625 returneaza HTTP 200
si confirma ca obiectul fara nume a fost salvat.

### Impact

API-ul permite salvarea datelor incomplete,
incalcand schema documentata a obiectului Pet.

### Recomandare

Validarea campurilor obligatorii pe server
inainte de salvarea obiectelor.

### Status

Open - defect confirmat.

## Rezultatele testarii automate

- Total teste: 6
- Passed: 5
- Failed: 1
- Defect confirmat: BUG-API-01
- Expected: 405
- Received: 200

## Analiza Trace Viewer

- Endpoint: POST /v2/pet
- Durata cererii POST: 692 ms
- Durata verificarii: 2 ms
- Durata operatiei DELETE: 167 ms
- Durata testului DOC-GAP: 903 ms

Testarea API permite verificarea directa a raspunsurilor
serverului, fara interactiunea cu interfata grafica.

## Concluzie

Prin testarea manuala si automata am identificat
neconcordante intre documentatia API si comportamentul
real al serverului. Testele Playwright au confirmat
lipsa validarii campului obligatoriu name.