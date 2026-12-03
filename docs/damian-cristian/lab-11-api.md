# Laboratorul 11 · Testarea API — Damian Cristian, TI-241 · id-ul meu: 1021220267

API-ul testat: Swagger Petstore, `https://petstore.swagger.io/v2` (documentație: `https://petstore.swagger.io/v2/swagger.json`).
Id-urile folosite: `1021220267` (id-ul meu) și `1021220267 + n` pentru înregistrările suplimentare, ca să nu existe două teste cu același id.
Toate request-urile manuale au fost trimise cu `curl` pe 2 decembrie 2026. Tot ce am creat a fost șters la final și am verificat cu GET că răspunsul este 404.

## 1. Ce spune documentația

- **POST /pet**: obligatorii = `name`, `photoUrls` (`id`, `category`, `tags`, `status` sunt opționale). `status` ∈ {`available`, `pending`, `sold`}. Response-urile listate = **doar `405 Invalid input`**, nu există niciun 200 în listă. Lacăt = da, 🔒 `petstore_auth` (`write:pets`, `read:pets`).
- **POST /store/order**: tipuri = `id` integer (int64), `petId` integer (int64), `quantity` integer (int32), `shipDate` string (date-time), `status` string, `complete` boolean. Niciun câmp nu este marcat ca obligatoriu. `status` ∈ {`placed`, `approved`, `delivered`}. Response-uri listate = `200 successful operation` (returnează un order) și `400 Invalid Order`. Fără lacăt.
- **GET /store/order/{orderId}**: id-uri valide = numere întregi de la 1 la 10 („For valid response try integer IDs with value >= 1 and <= 10", iar parametrul are `minimum: 1`, `maximum: 10`). Alte id-uri → „Other values will generated exceptions". Response-urile listate sunt `400 Invalid ID supplied` și `404 Order not found`.
- **Ce documentația NU spune**:
  - Dacă `quantity` poate fi 0 sau negativ. Este doar de tip `int32`, fără minim.
  - Ce acoperă „Invalid Order" (400). Interpretarea mea: un tip greșit, un status în afara enum-ului sau o dată invalidă.
  - Ce returnează un POST /pet reușit, deoarece nu este listat niciun 200.
  - Că 🔒 nu este verificat. Toate apelurile din acest laborator au mers fără cheie sau token.
  - Ce se întâmplă cu un id mai mare de 10 care există de fapt (vezi T02).

## 2. Test cases

„Expected" a fost scris din documentație înainte de trimiterea fiecărui request. „Actual" este ce a răspuns serverul.

| ID  | Request | Input | Expected (docs) | Actual | P/F |
|-----|---------|-------|-----------------|--------|-----|
| W1  | GET /pet/1021220267 | pet încă necreat | 404 `Pet not found` | 404 `{"code":1,"type":"error","message":"Pet not found"}` | P |
| W2  | POST /pet | id 1021220267, name `Lab11-damian`, status available | succes, body = pet-ul meu (este listat doar 405) | 200, același pet + `"tags":[]` | P |
| W3  | GET /pet/1021220267 | după W2 | 200, name `Lab11-damian` | 200, name `Lab11-damian`, status `available` | P |
| W4  | DELETE /pet/1021220267, apoi GET | după W3 | 200, apoi 404 | 200 `{"message":"1021220267"}`, apoi 404 `Pet not found` | P |
| T01 | POST /store/order | id 1021220267, petId 1021220267, qty 2, status `placed`, shipDate `2026-12-03T10:00:00.000Z` | 200 + același body | 200 + același body (shipDate apare ca `...000+0000`) | P |
| T02 | GET /store/order/1021220267 | id-ul meu de 10 cifre (peste maximul 10) | 400 Invalid ID („other values will generate exceptions") | 200 + order-ul meu | F |
| T03 | POST /store/order | quantity `0` | nedefinit în documentație | 200, order salvat cu `"quantity":0` | ? (întrebare) |
| T04 | POST /store/order | status `"lost"` (nu e în enum) | 400 Invalid Order | 200, order salvat cu `"status":"lost"` (GET îl returnează) | F |
| T05 | POST /store/order | quantity `-5` | 400 Invalid Order (interpretarea mea) | 200, order salvat cu `"quantity":-5` (GET îl returnează) | ? (întrebare) |
| T06 | POST /store/order | quantity `"two"` (text, nu int32) | 400 Invalid Order | **500** `{"code":500,"type":"unknown","message":"something bad happened"}` | F |
| T07 | POST /store/order | shipDate `"tomorrow"` (nu e date-time) | 400 Invalid Order | **500** `something bad happened` | F |
| T08 | POST /store/order | body gol `{}` | 400 Invalid Order (nu e nimic de comandat) | 200, order creat cu id de server `9223372000001085116`, `petId 0`, `quantity 0` | ? (întrebare) |
| T09 | DELETE /store/order/1021220267, de două ori | după T01 | 200, apoi 404 Order not found | 200, apoi 404 `{"message":"Order Not Found"}` | P |
| T10 | POST /pet | fără `name` (obligatoriu) | 405 Invalid input | 200, pet salvat fără nume (GET îl returnează) | F |
| T11 | POST /pet | status `"lost"` (nu e în enum) — ideea mea | 405 Invalid input | 200, pet salvat cu `"status":"lost"` | F |

Niciun rând nu este marcat cu steluță. Am trimis fiecare request cu curl, care nu validează body-ul față de schemă așa cum o face Swagger UI, deci niciunul nu a fost blocat.

Total: 15 rânduri · 6 P · 6 F · 3 întrebări.

## Întrebări pentru echipă

- Este valid un order cu `quantity: 0`? Documentația nu spune (T03).
- Ar trebui respinsă o quantity negativă? Este doar de tip `int32` (T05).
- Este acceptabil un order gol `{}`? Niciun câmp din `Order` nu este marcat ca obligatoriu, dar order-ul salvat are `petId 0` și `quantity 0` (T08).
- Ar trebui actualizată descrierea GET /store/order? Spune că funcționează doar id-urile 1–10, dar id-urile mai mari care există sunt returnate (T02).
- 🔒 de la POST /pet și DELETE /pet nu este verificat niciodată. Autentificarea ar trebui să fie impusă?

## 3. Bug report

**Titlu:** POST /store/order salvează un order cu un status în afara enum-ului permis (`"lost"`) în loc să returneze 400

**Request:** `POST https://petstore.swagger.io/v2/store/order`

**Body trimis:**

```json
{ "id": 1021220279, "petId": 1021220267, "quantity": 1, "status": "lost" }
```

**Expected:** `400 Invalid Order`. Documentația definește `Order.status` ca `"enum": ["placed", "approved", "delivered"]` și listează `"400": { "description": "Invalid Order" }` pentru acest endpoint.

**Actual:** `200 OK`, iar order-ul se întoarce cu statusul invalid:

```json
{"id":1021220279,"petId":1021220267,"quantity":1,"status":"lost","complete":false}
```

**Dovada că a fost salvat:** `GET https://petstore.swagger.io/v2/store/order/1021220279` → `200`, cu același body, inclusiv `"status":"lost"`.

**Severitate:** Medie (majoră pentru calitatea datelor). Serverul stochează order-uri într-o stare care, conform API-ului însuși, nu poate exista. Orice client care face switch pe `placed | approved | delivered` (urmărirea comenzilor, rapoarte, livrare) primește o valoare pe care nu o poate procesa, iar înregistrarea greșită rămâne în store. `POST /pet` are aceeași problemă cu `status: "lost"` (T11).

**Dovezi (se lipesc într-un terminal; ștergeți order-ul după aceea):**

```bash
curl -X POST 'https://petstore.swagger.io/v2/store/order' \
  -H 'Content-Type: application/json' \
  -d '{"id":1021220279,"petId":1021220267,"quantity":1,"status":"lost"}'
curl 'https://petstore.swagger.io/v2/store/order/1021220279'
curl -X DELETE 'https://petstore.swagger.io/v2/store/order/1021220279'
```

## 4. Automatizare

Fișierul spec: `tests/damian-cristian-api.spec.ts`. Folosește doar fixture-ul `request`, fără browser.
Rulare separată: `npx playwright test tests/damian-cristian-api.spec.ts`. Configurația pornește în continuare serverul de dezvoltare Daybreak, dar aceste teste nu îl folosesc.

| # | Test | Din tabel | Rezultat |
|---|------|-----------|----------|
| 1 | un pet necunoscut returnează 404 cu „Pet not found" | W1 | Pass |
| 2 | pet-ul meu poate fi creat și citit înapoi (id `MY_ID`) | W2, W3 | Pass |
| 3 | pet-ul meu dispare după delete (id `MY_ID + 1`) | W4 | Pass |
| 4 | un order round trip păstrează quantity și status (id `MY_ID + 2`) | T01 | Pass |
| 5 | findByStatus=sold returnează doar pet-uri sold | propriu (opțiunea B) | Pass |
| 6 | ștergerea aceluiași order de două ori răspunde 200, apoi 404 (id `MY_ID + 3`) | T09 | Pass |
| 7 | DOC-GAP: un order cu status în afara enum-ului este respins cu 400 (id `MY_ID + 4`) | T04 / bug report | **FAIL** (intenționat) |

- Teste: 7 · trecute 6 · picate 1 (DOC-GAP status enum). Linia de sumar a rulării: `1 failed`, `6 passed (8.0s)`.
- Fiecare test verde a fost roșu o dată, intenționat. Am rulat o copie temporară a fișierului, cu o aserțiune schimbată în fiecare test, și toate au picat cu un Expected / Received clar. De exemplu, `"pet not found"` vs `"Pet not found"`, quantity `4` vs `3`, `200` vs `404`. Apoi am șters copia.
- Testul roșu corespunde cu **T04** și cu bug report-ul din secțiunea 3. Verifică ce spune documentația (400), nu ce face API-ul. Eșec: `Expected: 400`, `Received: 200`, linia `expect(status).toBe(400)`.
- Fiecare test care creează date le șterge. Testul DOC-GAP își șterge order-ul înainte de aserțiune, astfel încât eșecul nu lasă order-ul în urmă. După rularea finală, GET pe id-urile `MY_ID` … `MY_ID + 4` a răspuns 404.
- **Trace-ul testului roșu** (report → testul DOC-GAP → Traces → pasul POST → Network):
  - **Trimis:** `POST /v2/store/order` cu `{"id":1021220271,"petId":1021220267,"quantity":1,"status":"lost","complete":false}` (82 de bytes, `content-type: application/json`).
  - **Primit:** `200 OK`. Body-ul este identic cu cel trimis, inclusiv `"status":"lost"`. Serverul este `Jetty(9.2.9.v20150224)`.
  - **Durată:** 1031 ms pentru POST. Aproximativ 504 ms din acest timp au fost conexiunea TLS, iar așteptarea serverului a fost de circa 172 ms. DELETE-ul de cleanup a durat 161 ms. Comparație cu un test UI din Lab 10 („F1: a created task shows its title...") de 435 ms: acela rulează pe serverul de dezvoltare local, deci este mai rapid decât un singur apel către Petstore-ul de la distanță. Un test API nu are pagină de încărcat, dar plătește rețeaua.
