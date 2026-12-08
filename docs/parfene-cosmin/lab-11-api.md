# Lab 11 - testare API - Parfene Cosmin - id-ul meu: 1742958316

## 1. Ce spune documentatia
- POST /pet: obligatorii = `name` si `photoUrls`; status poate fi {available, pending, sold}; raspunsuri listate = doar 405 Invalid input (nu apare niciun 200); are lacat (petstore_auth).
- POST /store/order: id si petId = integer int64, quantity = integer int32, shipDate = string date-time, complete = boolean; status poate fi {placed, approved, delivered}; raspunsuri listate = 200 si 400 Invalid Order; fara lacat.
- GET /store/order/{orderId}: id-uri valide = intre 1 si 10 ("Other values will generated exceptions"); pentru alte id-uri ar trebui 400 Invalid ID supplied sau 404 Order not found.
- Ce NU spune documentatia: daca quantity 0 sau negativ e permis, ce inseamna exact "Invalid Order", si ce intoarce POST /pet cand merge (200 nu e listat). La DELETE /store/order nu e listat nici un raspuns de succes.

## 2. Cazuri de test
| ID | Request | Input | Expected (docs) | Actual | P/F |
|----|---------|-------|-----------------|--------|-----|
| T01 | POST + GET /store/order | id-ul meu, qty 2 | 200 + acelasi corp | 200, GET 200 acelasi corp | P |
| T02 | POST /store/order | quantity 0 | neclar (vezi intrebari) | 200 | P |
| T03 | POST /store/order | quantity -5 | 400 Invalid Order | 200, GET dupa: 200 cu "quantity": -5 salvat | F |
| T04 | POST /store/order | status "banana" | 400 Invalid Order | 200 | F |
| T05 | POST /store/order | quantity "two" | 400 Invalid Order | 500 "something bad happened" | F |
| T06 | POST /store/order | shipDate "tomorrow" | 400 Invalid Order | 500 "something bad happened" | F |
| T07 | POST /store/order | corp gol {} | 400 Invalid Order | 200, a creat comanda cu petId 0 si quantity 0 | F |
| T08 | DELETE /store/order x2 | aceeasi comanda | a doua: 404 Order not found | 200, apoi 404 | P |
| T09 | POST /pet | fara name | 405 Invalid input | 200 | F |
| T10* | GET /store/order/{id} | id-ul meu (10 cifre) | 400 Invalid ID supplied | blocat de Swagger UI; din cod: 404 | F |

`*` = Swagger UI nu a trimis cererea (id-ul e peste maximul de 10 din documentatie), am trimis-o din cod.

## Intrebari pentru echipa
- E valida o comanda cu quantity 0? Documentatia nu spune.
- Ce validari acopera "400 Invalid Order"? Nu e descris nicaieri.
- De ce POST /pet nu listeaza niciun raspuns 200?

## 3. Raport de bug
**Titlu:** POST /store/order accepta si salveaza o comanda cu quantity negativ (-5)

**Request:** POST https://petstore.swagger.io/v2/store/order

**Body trimis:**
```json
{ "id": 1742958328, "petId": 1742958316, "quantity": -5, "shipDate": "2026-12-10T10:00:00.000Z", "status": "placed", "complete": false }
```

**Expected:** 400 (docs: "400 Invalid Order"). O cantitate negativa nu poate fi o comanda valida.

**Actual:** 200, comanda e acceptata cu quantity -5.

**Dovada ca s-a salvat:** GET https://petstore.swagger.io/v2/store/order/1742958328 -> 200, corpul are `"quantity": -5`.

**Severitate:** mare, pentru ca date gresite ajung in baza de date fara nicio eroare si orice raport sau calcul cu comenzi o sa iasa gresit.

**Dovada (curl):**
```
curl -X POST "https://petstore.swagger.io/v2/store/order" -H "Content-Type: application/json" -d "{\"id\":1742958328,\"petId\":1742958316,\"quantity\":-5,\"status\":\"placed\",\"complete\":false}"
```

## 4. Automatizare
- Teste: 6 - trecute 5 - picat 1 (DOC-GAP: an order with negative quantity returns 400 Invalid Order)
- Testul rosu corespunde cu: T03 / raportul de bug de mai sus
- Trace: a trimis comanda cu quantity -5, a primit 200 in loc de 400, a durat ~ ms
