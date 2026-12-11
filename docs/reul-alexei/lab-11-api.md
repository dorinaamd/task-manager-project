# Laboratorul 11 — Testarea API-ului Petstore

**Student / branch:** reul-alexei / `lab-11-reul-alexei`

**API:** `https://petstore.swagger.io/v2`
**ID de test generat:** `7316042895` (valoare aleatoare pentru laborator, nu dată personală)

## 1. Ce spune documentația

- **POST /pet:** corpul este obligatoriu; `Pet.name` și `Pet.photoUrls` sunt câmpurile obligatorii. `status` acceptă `available`, `pending` sau `sold`. Răspunsurile documentate: `405 Invalid input`. Un răspuns de succes `200` nu este listat.
- **GET /pet/{petId}:** parametrul `petId` este `integer/int64`; sunt documentate `200`, `400 Invalid ID supplied` și `404 Pet not found`.
- **DELETE /pet/{petId}:** `petId` este `integer/int64`; sunt documentate `400 Invalid ID supplied` și `404 Pet not found`. Răspunsul de succes nu este listat.
- **POST /store/order:** corpul este obligatoriu. `Order` conține `id` (`int64`), `petId` (`int64`), `quantity` (`int32`), `shipDate` (`date-time`), `status` (`placed`, `approved`, `delivered`) și `complete` (`boolean`). Schema nu marchează câmpuri obligatorii. Răspunsuri: `200 successful operation`, `400 Invalid Order`.
- **GET /store/order/{orderId}:** parametrul este `integer/int64`; documentația spune că răspunsurile valide folosesc ID-uri 1–10 și că alte valori generează excepții. Răspunsuri listate: `200`, `400 Invalid ID supplied`, `404 Order not found`.
- **GET /store/inventory:** răspuns `200`, obiect cu numere întregi pentru cantitățile pe status.

**Documentația nu clarifică:** codurile de succes pentru POST/DELETE pet; ce câmpuri din Order sunt obligatorii; dacă `quantity` poate fi zero sau negativ; și limitele de ID acceptate la POST /store/order. Pentru parametrul nenumeric, tipul integer și răspunsul `400 Invalid ID supplied` sugerează o eroare de client.

## 2. Cazuri de test manuale

Expected a fost notat din contractul Swagger înainte de trimiterea fiecărei cereri. „F” marchează o diferență față de documentație; `?` indică o regulă pe care documentația nu o definește.

| ID | Cerere / date | Expected (documentație) | Actual | Rezultat |
|---|---|---|---|---|
| T01 | `GET /pet/7316042904` (ID inexistent) | `404 Pet not found` | `404`, `Pet not found` | P |
| T02 | `POST /pet` cu ID-ul meu și un Pet valid | Documentația listează numai `405 Invalid input`; nu definește succesul | `200`, Pet-ul este returnat; Swagger îl marchează „Undocumented” | F |
| T03 | `GET /pet/7316042895` după POST | `200`, Pet-ul creat | `200`, numele și statusul trimise au fost returnate | P |
| T04 | `DELETE /pet/7316042895` | Documentația listează `400`/`404`, fără răspuns de succes | `200`, confirmare de ștergere | F |
| T05 | `GET /pet/7316042895` după DELETE | `404 Pet not found` | `404`, `Pet not found` | P |
| T06 | `POST /store/order` cu `quantity: "two"` | `400 Invalid Order` (tipul declarat este integer) | `400`, `bad input` | P |
| T07 | `POST /store/order` cu `shipDate: "tomorrow"` | `400 Invalid Order` (formatul declarat este date-time) | `400`, `bad input` | P |
| T08 | `POST /store/order` cu `{}` | Contractul nu declară câmpuri Order obligatorii; `200` este listat | `200`, răspunsul a creat ordinul `57285388` cu cantitate `0` și valori implicite; imediat după DELETE, GET a răspuns `404`. O verificare ulterioară a aceluiași ID a întors `200`; starea API-ului public este instabilă, iar înregistrarea nu a fost ștearsă din nou. | P / întrebare |
| T09* | `GET /store/order/not-a-number` | `400 Invalid ID supplied` | Swagger UI a blocat cererea; trimisă din cod: `404` cu mesaj `java.lang.NumberFormatException: For input string: "not-a-number"` | F |
| T10 | `GET /pet/not-a-number` | `400 Invalid ID supplied` | `404` cu mesaj `java.lang.NumberFormatException: For input string: "not-a-number"` | F |
| T11 | `GET /store/inventory` | `200`, obiect cu număr întreg per status | `200`; valorile returnate au fost numere întregi nenegative | P |
| T12 | `POST /store/order` cu ID-ul meu + 2 și câmpuri numerice valide | Modelul declară ID int64; limita la POST nu este precizată | `400`, `bad input`; GET order documentează separat intervalul 1–10 | ? |

`*` Swagger UI a afișat „Please correct the following validation errors” și „Value must be an integer”, deci nu a trimis T09. Cererea a fost trimisă ulterior din testul API, conform laboratorului. Nu s-au folosit ID-uri existente pentru ștergere; datele Pet create au fost șterse.

## Întrebări pentru echipă

- Ce coduri de succes trebuie documentate pentru `POST /pet` și `DELETE /pet/{petId}`?
- Ce câmpuri sunt obligatorii la `Order` și este permisă cantitatea zero?
- Ce interval de ID acceptă efectiv `POST /store/order`? Modelul declară int64, dar probele cu ID-uri de test au primit `400`.

## 3. Raport de bug

**Titlu:** `[GET /store/order/{orderId}] un ID nenumeric întoarce 404 în loc de 400`

**Request:** `GET https://petstore.swagger.io/v2/store/order/not-a-number`

**Expected:** `400 Invalid ID supplied`, conform secțiunii Responses din Swagger; Swagger UI identifică parametrul ca integer și blochează valoarea.

**Actual:** `404` cu corpul:

```json
{"code":404,"type":"unknown","message":"java.lang.NumberFormatException: For input string: \"not-a-number\""}
```

**Reproducere (PowerShell):**

```powershell
curl.exe -sS -w "`nHTTP_STATUS:%{http_code}`n" "https://petstore.swagger.io/v2/store/order/not-a-number"
```

**Dovada:** aceeași problemă a fost observată la `GET /pet/not-a-number`. Cererile sunt GET-uri fără efect asupra datelor.

**Severitate:** Medie — clienții nu pot distinge eroarea de input invalid conform codurilor documentate, iar corpul răspunsului expune numele unei excepții interne.

## 4. Automatizare și analiză trace

Spec-ul [reul-alexei-api.spec.ts](../../tests/reul-alexei-api.spec.ts) conține 6 teste: 5 trec și testul `DOC-GAP` eșuează intenționat deoarece API-ul răspunde `404`, nu `400`.

- Requestul din trace: `GET /v2/store/order/not-a-number`, fără body.
- Răspuns: HTTP `404`; mesajul include `NumberFormatException`.
- Trace-ul acestei rulări: aproximativ `850 ms` total (`138 ms` timp de răspuns al serverului); durata testului Playwright a fost `602 ms`. Timpii variază între rulări.
- Testele care creează Pet-uri folosesc ID-uri diferite și șterg datele în `finally`.
- Artefactele Playwright sunt generate în `test-results/` și `playwright-report/`; nu se includ în commit.
