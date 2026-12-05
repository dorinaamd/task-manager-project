# Laboratorul 11 – API Testing

**Student:** Daniel Pesterev
**ID personal:** 1837296045
**Aplicația:** Swagger Petstore
**API Base URL:** https://petstore.swagger.io/v2

## 1. Analiza documentației API
### POST /pet

- Scop: adăugarea unui animal în magazin.
- Câmpuri obligatorii: name, photoUrls.
- Valori permise pentru status: available, pending, sold.
- Cod de răspuns documentat: 405 (Invalid input).
- Lacăt de autorizare: prezent.
- Formatul datelor: application/json.
- Observație: documentația nu listează codul 200
  pentru adăugarea cu succes a unui animal.

### POST /store/order

- Scop: crearea unei comenzi pentru un animal.
- Body obligatoriu: da.
- Tipurile câmpurilor:
  - id: integer (int64).
  - petId: integer (int64).
  - quantity: integer (int32).
  - shipDate: string (date-time).
  - status: string.
  - complete: boolean.
- Valori permise pentru status: placed, approved, delivered.
- Coduri de răspuns documentate:
  - 200: Successful operation.
  - 400: Invalid Order.
- Lacăt de autorizare: absent.
- Formatul datelor: application/json.
- Presupunere: codul 400 ar trebui returnat pentru
  cantități negative, tipuri de date incorecte
  sau valori nepermise pentru status.
- Observație: documentația nu precizează exact
  condițiile în care este returnat codul 400.

### GET /store/order/{orderId}

- Scop: obținerea unei comenzi după ID.
- Parametru obligatoriu: orderId.
- Tipul parametrului: integer (int64).
- Intervalul ID-urilor valide conform documentației: 1–10.
- Valorile din afara intervalului ar trebui să genereze erori.
- Coduri de răspuns documentate:
  - 200: Successful operation.
  - 400: Invalid ID supplied.
  - 404: Order not found.
- Lacăt de autorizare: absent.
- Formatul răspunsului: application/json.

### Aspecte neprecizate în documentație

- POST /pet nu documentează codul 200 pentru succes.
- POST /store/order nu precizează limitele cantității.
- Nu sunt descrise exact condițiile pentru eroarea 400.
- GET /store/order/{orderId} nu precizează exact ce
  eroare va fi returnată pentru fiecare ID din afara
  intervalului 1–10.

## 2. Testarea manuală a API-ului

| ID | Metoda | Endpoint | Date de intrare | Rezultat așteptat | Rezultat real | Status |
|---|---|---|---|---|---|---|
| TC-01 | GET | /pet/{petId} | 1837296045 | 404 - Pet not found | 404 - Pet not found | PASS |
| TC-02 | POST | /pet | id=1837296045, name=Rex, photoUrls=[], status=available | 200 - Animal creat | 200 - Animal creat, cod nedocumentat | PASS |
| TC-03 | GET | /pet/{petId} | 1837296045 | 200 - Datele animalului Rex | 200 - Datele animalului Rex sunt corecte | PASS |
| TC-04 | DELETE | /pet/{petId} | 1837296045 | 200 - Stergere reusita | 200 - Stergere reusita, cod nedocumentat | PASS |
| TC-05 | GET | /pet/{petId} | 1837296045 | 404 - Pet not found | 404 - Pet not found | PASS |
| TC-06 | POST | /store/order | id=1837296045, quantity=2, status=placed | 200 - Comanda creata | 200 - Comanda creata | PASS |
| TC-07* | GET | /store/order/{orderId} | 1837296045 | Eroare pentru ID in afara intervalului 1-10 | Swagger UI: BLOCKED; curl: 200 OK | FAIL |
| TC-08 | POST | /store/order | quantity=0 | 400 - Invalid Order (presupunere) | 200 - Comanda acceptata | QUESTION |
| TC-09 | POST | /store/order | quantity=-5 | 400 - Invalid Order (presupunere) | 200 - Cantitate negativa acceptata | QUESTION |
| TC-10 | POST | /store/order | status=invalid | 400 - Invalid Order | 200 - Status invalid acceptat | FAIL |
| TC-11* | POST | /store/order | quantity="two" | 400 - Invalid Order | Blocked by Swagger UI | BLOCKED |
| TC-12 | POST | /pet | status=invalid | 405 - Invalid input | 200 - Status invalid acceptat | FAIL |
| TC-13 | POST | /pet | Campul name lipseste | 405 - Invalid input | 200 - Animal acceptat fara nume | FAIL |

## 3. Întrebări pentru echipa de dezvoltare

1. Este permisă crearea unei comenzi cu quantity = 0?
2. Este permisă o cantitate negativă?
3. Trebuie verificată existența animalului înainte
   de crearea unei comenzi?
4. De ce POST /pet și DELETE /pet/{petId} returnează
   codul 200, deși acesta nu este documentat?
5. De ce POST /store/order acceptă ID-uri mai mari
   decât 10, iar interfața Swagger blochează
   căutarea comenzilor cu aceste ID-uri?

## 4. Bug Report

- Bug ID: BUG-01
- Titlu: API-ul permite crearea unui animal fără nume.
- Endpoint: POST /pet
- Severitate propusă: Medium
- Prioritate propusă: High
- Data: 03.12.2026
- Status: Open

### Pași de reproducere

1. Accesează Swagger Petstore.
2. Deschide endpoint-ul POST /pet.
3. Apasă Try it out.
4. Introdu următorul JSON:

{
  "id": 1837296045,
  "photoUrls": [],
  "status": "available"
}

5. Apasă Execute.
6. Verifică răspunsul serverului.

### Rezultat așteptat

Serverul respinge cererea și returnează codul 405,
deoarece câmpul name este obligatoriu.

### Rezultat real

Serverul returnează codul 200 și acceptă animalul
fără câmpul name.

### Impact

În sistem pot fi introduse animale cu date incomplete.

## 5. Testarea automată cu Playwright

| ID | Test | Cod așteptat | Cod real | Status |
|---|---|---|---|---|
| AT-01 | GET a missing pet returns 404 | 404 | 404 | PASS |
| AT-02 | POST creates a valid pet | 200 | 200 | PASS |
| AT-03 | GET returns the created pet | 200 | 200 | PASS |
| AT-04 | DELETE removes a pet | 404 după ștergere | 404 | PASS |
| AT-05 | POST rejects a pet without name | 405 | 200 | FAIL |
| AT-06 | POST rejects an order with invalid quantity type | 400 | 500 | FAIL |

### Rezultatele executării

- Total teste: 6
- PASS: 4
- FAIL: 2
- Durata totală: 4,7 secunde.

### Verificarea aserțiunilor

Primul test a fost modificat intenționat pentru
a aștepta codul 200 în loc de 404.
Testul a eșuat, confirmând funcționarea aserțiunii.
Ulterior, valoarea corectă 404 a fost restabilită.

### Verificarea cererilor blocate de Swagger

TC-11 a fost verificat direct prin Playwright.
Serverul a returnat codul 500 în loc de 400.
TC-07 a fost verificat direct prin curl.
Serverul a returnat 200 OK, deși ID-ul comenzii
depășește limita documentată de 10.

## 6. Concluzie

În cadrul laboratorului am analizat documentația
Swagger, am efectuat testarea manuală și am
automatizat 6 teste utilizând Playwright.

Am identificat probleme de validare a datelor,
neconcordanțe în documentație și gestionarea
incorectă a unor cereri invalide.

Testarea automată a permis transmiterea directă
a cererilor blocate de interfața Swagger.