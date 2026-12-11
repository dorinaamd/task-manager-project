# Laboratorul 11 · Testarea API-ului Swagger Petstore

Oprea Alexandru · INFa-241 · 11 decembrie 2026

Am folosit [specificația Swagger v2](https://petstore.swagger.io/v2/swagger.json) și adresa de bază `https://petstore.swagger.io/v2`. Pentru verificările individuale am folosit ID-ul 2411307613. Testele automate pornesc de la 2411307681 și folosesc ID-uri distincte.

## 1. Ce precizează documentația

| Operație | Date și restricții | Răspunsuri documentate |
| --- | --- | --- |
| POST /pet | Corp obligatoriu. Câmpurile name și photoUrls sunt obligatorii. Status poate fi available, pending sau sold. Lacătul indică autorizarea petstore_auth cu drepturi read:pets și write:pets. | 405 pentru date invalide. Răspunsul 200 observat la creare lipsește din listă. |
| POST /store/order | Corp obligatoriu. id și petId sunt int64, quantity este int32, shipDate este date-time, complete este boolean. Status permite placed, approved sau delivered. | 200 pentru succes, 400 pentru comandă invalidă |
| GET /store/order/{orderId} | Parametru obligatoriu, întreg int64 între 1 și 10 inclusiv | 200 pentru succes, 400 pentru ID invalid, 404 pentru comandă inexistentă |

Modelul Order nu stabilește o cantitate minimă. Am separat această ambiguitate de încălcările explicite de tip sau de enumerare.

## 2. Cazuri de test

Am pornit de la comanda cu id și petId egale cu 2411307613, quantity 2, status placed și complete false. Am schimbat câte un câmp și am verificat prin GET ce a salvat serverul. Am șters comenzile create între scenarii.

| ID | Cerere | Intrare | Rezultat așteptat | Rezultat obținut | Verdict |
| --- | --- | --- | --- | --- | --- |
| T01 | POST /store/order | Comanda inițială | 200 și aceleași valori | 200, cantitate 2, placed, false | P |
| T02 ★ | GET /store/order/2411307613 | ID mai mare de 10 după T01 | Interfața blochează valoarea, serverul ar trebui să răspundă cu 400 | Swagger UI a blocat trimiterea. Cererea directă a întors 200 și comanda creată | F pentru API |
| T03 | DELETE /store/order/2411307613 | Comanda din T01 | Ștergere reușită | 200 cu ID-ul comenzii | P |
| T04 | DELETE /store/order/2411307613 | Repetarea ștergerii | 404 | 404, Order Not Found | P |
| T05 | POST /store/order | quantity 0 | Tip valid, limita inferioară lipsește | 200, GET a confirmat 0 | De clarificat |
| T06 | POST /store/order | quantity -5 | Tip valid, limita inferioară lipsește | 200, GET a confirmat -5 | De clarificat |
| T07 | POST /store/order | status delayed | 400, valoare în afara enumerării | 200, GET a confirmat delayed | F |
| T08 | POST /store/order | quantity "two" | 400, tip invalid | 500, GET ulterior 404 | F |
| T09 | POST /store/order | shipDate "tomorrow" | 400, format invalid | 500, GET ulterior 404 | F |
| T10 | POST /store/order | complete true | 200 cu true | 200, GET a confirmat true | P |
| T11 | POST /store/order | quantity 1.5 | 400, valoarea nu este întreagă | 200, GET a întors 1 | F |
| T12 | POST /store/order | quantity 3 | 200 cu 3 | 200, GET a confirmat 3 | P |

★ Swagger UI a afișat „Value must be less than or equal to 10”. Am verificat separat răspunsul serverului prin Playwright.

### Întrebări pentru echipă

- Cantitatea minimă acceptată este 1? Cum trebuie tratate comenzile cu zero sau cu valori negative?
- Limita de 10 pentru citirea comenzilor este încă valabilă sau trebuie actualizată specificația?
- Ce răspuns de succes ar trebui documentat pentru POST /pet?

## 3. BUG-API-01 · POST /store/order salvează statutul invalid delayed

**Reproducere.** Cu ID-ul de test liber, am trimis cererea de mai jos și apoi am citit comanda. La repetare trebuie folosit un ID liber pentru a evita suprascrierea datelor altui utilizator.

```bash
curl -X POST 'https://petstore.swagger.io/v2/store/order' \
  -H 'accept: application/json' -H 'Content-Type: application/json' \
  -d '{"id":2411307613,"petId":2411307613,"quantity":2,"status":"delayed","complete":false}'
curl 'https://petstore.swagger.io/v2/store/order/2411307613'
curl -X DELETE 'https://petstore.swagger.io/v2/store/order/2411307613'
```

**Așteptat.** HTTP 400 Invalid Order. Modelul Order permite numai placed, approved și delivered.

**Obținut.** POST și GET au returnat HTTP 200 cu același corp.

```json
{"id":2411307613,"petId":2411307613,"quantity":2,"status":"delayed","complete":false}
```

**Severitate majoră.** O aplicație care filtrează comenzile după cele trei valori documentate poate omite complet această comandă. GET confirmă că valoarea a fost salvată. Am eliminat înregistrarea după verificare.

## 4. Automatizare și analiza execuției

Comanda de rulare este `npx playwright test tests/oprea-alexandru-api.spec.ts`.

| Verificare | Rezultat |
| --- | --- |
| ID de animal inexistent și mesajul Pet not found | Pass |
| Creare animal și recitirea numelui și statutului | Pass |
| GET după ștergerea animalului | Pass |
| Filtrul sold întoarce exclusiv animale vândute | Pass |
| Crearea și citirea unei comenzi cu două unități | Pass |
| DOC-GAP · statut invalid, cazul T07 | Fail |

Am schimbat temporar valorile așteptate ca să verific dacă testele detectează diferențele. După restabilirea aserțiunilor am obținut **5 Pass și 1 Fail**.

În trace, testul DOC-GAP a verificat mai întâi că ID-ul este liber (GET 404). Corpul trimis prin POST apare mai jos.

```json
{"id":2411307684,"petId":2411307681,"quantity":2,"status":"delayed","complete":false}
```

Serverul a răspuns cu **200 în 3 379 ms**, deși testul aștepta 400. Cererea a durat mai mult decât testul UI de adăugare din laboratorul 10 (554 ms). Cererea API a traversat rețeaua până la serviciul public, iar aplicația UI a rulat local. Blocul `finally` a șters comanda cu succes (DELETE 200).
