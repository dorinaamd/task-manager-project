# Laboratorul nr. 11 – Testarea API utilizând Swagger și Playwright

**Student:** Sainciuc Beatricie  
**Disciplina:** Testare software  
**API testat:** Swagger Petstore API

## 1. Obiectivul lucrării

Obiectivul acestei lucrări de laborator este studierea și aplicarea metodelor de testare a unui API REST, utilizând Swagger UI pentru testarea manuală și Playwright pentru testarea automatizată.

În cadrul laboratorului am analizat documentația API-ului, am elaborat cazuri de testare pozitive și negative, am verificat codurile de răspuns HTTP și am identificat probleme privind validarea parametrilor transmiși către server.

## 2. Instrumente utilizate

- Visual Studio Code – elaborarea codului și a documentației;
- Swagger UI – analizarea documentației și testarea manuală a API-ului;
- Playwright – implementarea și executarea testelor automatizate;
- TypeScript – limbajul utilizat pentru scrierea testelor;
- Google Chrome DevTools – verificarea cererilor și răspunsurilor HTTP;
- Git și GitHub – gestionarea și publicarea laboratorului.

## 3. Descrierea API-ului testat

Pentru realizarea laboratorului am utilizat API-ul Swagger Petstore, care permite gestionarea informațiilor despre animalele dintr-un magazin.

Documentația API-ului:

https://petstore.swagger.io/

Adresa de bază a API-ului:

https://petstore.swagger.io/v2

Endpoint-ul ales pentru testare:

`GET /pet/findByStatus`

Acest endpoint permite obținerea unei liste de animale în funcție de statutul acestora.

Parametrul `status` este obligatoriu și acceptă următoarele valori:

- `available` – animal disponibil;
- `pending` – animal în așteptare;
- `sold` – animal vândut.

Conform documentației Swagger, endpoint-ul permite și transmiterea mai multor valori separate prin virgulă.

### Codurile de răspuns documentate

| Cod HTTP | Descriere |
|---|---|
| 200 OK | Cererea a fost executată cu succes |
| 400 Bad Request | Valoarea parametrului status este invalidă |

## 4. Cerințe analizate

| ID | Cerință |
|---|---|
| R1 | API-ul trebuie să permită filtrarea după statutul available. |
| R2 | API-ul trebuie să permită filtrarea după statutul sold. |
| R3 | API-ul trebuie să permită filtrarea după statutul pending. |
| R4 | API-ul trebuie să gestioneze valorile invalide ale parametrului status. |
| R5 | Parametrul status este obligatoriu. |
| R6 | API-ul trebuie să permită filtrarea după mai multe statuturi valide. |
| R7 | Răspunsul trebuie să conțină animale care corespund statuturilor solicitate. |

Pentru cazurile negative am utilizat o abordare de validare strictă, conform căreia valorile invalide, valorile goale și lipsa parametrului obligatoriu trebuie respinse cu HTTP 400.

Documentația nu descrie explicit toate combinațiile de date invalide, astfel încât unele rezultate așteptate reprezintă criterii stabilite în cadrul testării.

## 5. Tehnici de testare utilizate

În cadrul laboratorului am utilizat următoarele tehnici:

- Testare pozitivă – transmiterea valorilor valide;
- Testare negativă – transmiterea valorilor invalide;
- Partiționarea în clase de echivalență – împărțirea datelor în valori valide și invalide;
- Testarea parametrilor obligatorii – verificarea comportamentului în cazul lipsei parametrului;
- Testarea combinațiilor de date – transmiterea mai multor statuturi;
- Verificarea codurilor HTTP;
- Verificarea structurii și conținutului răspunsurilor JSON.

## 6. Cazuri de testare

### TC-API-01 – Filtrarea după statutul available

**Tip:** Pozitiv  
**Cerințe:** R1, R7  
**Prioritate:** High  
**Metoda HTTP:** GET

**Date de intrare:** `status=available`

**Endpoint:** `/pet/findByStatus?status=available`

**Pași de executare:**

1. Se accesează documentația Swagger.
2. Se selectează endpoint-ul GET /pet/findByStatus.
3. Se selectează valoarea available.
4. Se execută cererea.
5. Se verifică răspunsul serverului.

**Rezultat așteptat:**

- Cod HTTP 200.
- Răspunsul conține o listă de animale cu statutul available.

**Rezultat manual obținut:**

Serverul a returnat HTTP 200 și o listă de animale disponibile.

**Rezultat automatizat:** PASS

**Concluzie:** Funcționalitatea verificată corespunde rezultatului așteptat.

---

### TC-API-02 – Filtrarea după statutul sold

**Tip:** Pozitiv  
**Cerințe:** R2, R7  
**Prioritate:** High  
**Metoda HTTP:** GET

**Date de intrare:** `status=sold`

**Endpoint:** `/pet/findByStatus?status=sold`

**Pași de executare:**

1. Se accesează endpoint-ul GET /pet/findByStatus.
2. Se selectează valoarea sold.
3. Se execută cererea.
4. Se verifică răspunsul serverului.

**Rezultat așteptat:**

- Cod HTTP 200.
- Răspunsul conține animale cu statutul sold.

**Rezultat manual obținut:**

Serverul a returnat HTTP 200 și o listă de animale vândute.

**Rezultat automatizat:** PASS

**Concluzie:** Filtrarea după statutul sold funcționează conform verificărilor efectuate.

---

### TC-API-03 – Filtrarea după statutul pending

**Tip:** Pozitiv  
**Cerințe:** R3, R7  
**Prioritate:** High  
**Metoda HTTP:** GET

**Date de intrare:** `status=pending`

**Endpoint:** `/pet/findByStatus?status=pending`

**Pași de executare:**

1. Se accesează endpoint-ul GET /pet/findByStatus.
2. Se selectează valoarea pending.
3. Se execută cererea.
4. Se verifică răspunsul serverului.

**Rezultat așteptat:**

- Cod HTTP 200.
- Răspunsul conține animale cu statutul pending.

**Rezultat manual obținut:**

Serverul a returnat HTTP 200 și o listă de animale aflate în așteptare.

**Rezultat automatizat:** PASS

**Concluzie:** Filtrarea după statutul pending funcționează conform verificărilor efectuate.

---

### TC-API-04 – Transmiterea unui statut invalid

**Tip:** Negativ  
**Cerință:** R4  
**Prioritate:** High  
**Metoda HTTP:** GET

**Date de intrare:** `status=invalid`

**Endpoint:** `/pet/findByStatus?status=invalid`

**Pași de executare:**

1. Se transmite o cerere GET cu valoarea invalid.
2. Se deschide secțiunea Network din Chrome DevTools.
3. Se verifică răspunsul și codul HTTP.

**Rezultat așteptat:**

Serverul trebuie să returneze HTTP 400, deoarece valoarea transmisă nu este validă.

**Rezultat manual obținut:**

Serverul a returnat HTTP 200 și o listă goală în format XML.

**Rezultat automatizat:**

- Expected: 400
- Received: 200

**Status:** FAIL

**Concluzie:** API-ul nu returnează codul de eroare documentat pentru valoarea invalidă.

---

### TC-API-05 – Lipsa parametrului status

**Tip:** Negativ  
**Cerință:** R5  
**Prioritate:** High  
**Metoda HTTP:** GET

**Date de intrare:** Parametrul status nu este transmis.

**Endpoint:** `/pet/findByStatus`

**Pași de executare:**

1. Se transmite cererea fără parametrul status.
2. Se verifică răspunsul serverului.
3. Se verifică codul HTTP în secțiunea Network.

**Rezultat așteptat:**

Serverul trebuie să respingă cererea cu HTTP 400, conform criteriului de validare strictă, deoarece parametrul este obligatoriu.

**Rezultat manual obținut:**

Serverul a returnat HTTP 200 și o listă goală.

**Rezultat automatizat:**

- Expected: 400
- Received: 200

**Status:** FAIL

**Concluzie:** Serverul acceptă cererea chiar dacă parametrul obligatoriu lipsește.

---

### TC-API-06 – Transmiterea unui parametru status gol

**Tip:** Negativ  
**Cerințe:** R4, R5  
**Prioritate:** High  
**Metoda HTTP:** GET

**Date de intrare:** `status=`

**Endpoint:** `/pet/findByStatus?status=`

**Pași de executare:**

1. Se transmite cererea cu parametrul status fără valoare.
2. Se verifică răspunsul serverului.
3. Se verifică codul HTTP.

**Rezultat așteptat:**

Serverul trebuie să returneze HTTP 400, conform criteriului de validare strictă.

**Rezultat manual obținut:**

Serverul a returnat HTTP 200 și o listă care conținea un animal cu statutul gol.

**Rezultat automatizat:**

- Expected: 400
- Received: 200

**Status:** FAIL

**Concluzie:** API-ul acceptă parametrul status fără valoare și poate returna date cu statutul gol.

---

### TC-API-07 – Filtrarea după două statuturi valide

**Tip:** Pozitiv  
**Cerințe:** R6, R7  
**Prioritate:** High  
**Metoda HTTP:** GET

**Date de intrare:** `status=available,sold`

**Endpoint:** `/pet/findByStatus?status=available,sold`

**Pași de executare:**

1. Se transmite cererea cu două statuturi valide separate prin virgulă.
2. Se verifică răspunsul serverului.
3. Se verifică statuturile animalelor returnate.

**Rezultat așteptat:**

- Cod HTTP 200.
- Lista conține doar animale cu statutul available sau sold.

**Rezultat manual obținut:**

Serverul a returnat HTTP 200 și o listă de animale.

**Rezultat automatizat:** PASS

Testul automatizat a verificat că fiecare animal returnat are unul dintre cele două statuturi permise.

**Concluzie:** Răspunsul respectă criteriile de filtrare verificate.

---

### TC-API-08 – Transmiterea statutului cu majuscule

**Tip:** Negativ  
**Cerință:** R4  
**Prioritate:** Medium  
**Metoda HTTP:** GET

**Date de intrare:** `status=AVAILABLE`

**Endpoint:** `/pet/findByStatus?status=AVAILABLE`

**Pași de executare:**

1. Se transmite valoarea AVAILABLE, scrisă cu majuscule.
2. Se verifică răspunsul serverului.
3. Se verifică codul HTTP.

**Rezultat așteptat:**

Serverul trebuie să returneze HTTP 400, conform validării stricte a valorilor documentate.

**Rezultat manual obținut:**

Serverul a returnat HTTP 200 și o listă goală.

**Rezultat automatizat:**

- Expected: 400
- Received: 200

**Status:** FAIL

**Concluzie:** API-ul nu semnalează printr-un cod de eroare utilizarea unei valori scrise cu majuscule.

---

### TC-API-09 – Transmiterea statutului cu spații suplimentare

**Tip:** Negativ  
**Cerință:** R4  
**Prioritate:** Medium  
**Metoda HTTP:** GET

**Date de intrare:** Valoarea available cu spații la început și la sfârșit.

**Endpoint:** `/pet/findByStatus?status=%20available%20`

**Pași de executare:**

1. Se transmite valoarea available cu spații suplimentare.
2. Se verifică răspunsul serverului.
3. Se verifică codul HTTP.

**Rezultat așteptat:**

Serverul trebuie să returneze HTTP 400, conform criteriului de validare strictă.

**Rezultat manual obținut:**

Serverul a returnat HTTP 200 și o listă goală.

**Rezultat automatizat:**

- Expected: 400
- Received: 200

**Status:** FAIL

**Concluzie:** API-ul nu respinge valoarea cu spații suplimentare printr-un cod de eroare.

---

### TC-API-10 – Combinarea unui statut valid cu unul invalid

**Tip:** Negativ  
**Cerințe:** R4, R6  
**Prioritate:** High  
**Metoda HTTP:** GET

**Date de intrare:** `status=available,invalid`

**Endpoint:** `/pet/findByStatus?status=available,invalid`

**Pași de executare:**

1. Se transmite o cerere care conține un statut valid și unul invalid.
2. Se verifică răspunsul serverului.
3. Se verifică codul HTTP.

**Rezultat așteptat:**

Conform criteriului de validare strictă, serverul trebuie să returneze HTTP 400 dacă cel puțin una dintre valorile transmise este invalidă.

**Rezultat manual obținut:**

Serverul a returnat HTTP 200 și o listă care conținea animale cu statutul available.

**Rezultat automatizat:**

- Expected: 400
- Received: 200

**Status:** FAIL

**Concluzie:** API-ul acceptă combinația de valori și pare să ignore valoarea invalidă.

## 7. Implementarea testelor automatizate

Pentru automatizarea cazurilor de testare am utilizat framework-ul Playwright și limbajul TypeScript.

Fișierul care conține testele automatizate este:

`tests/lab11-sainciuc-beatricie.spec.ts`

În cadrul testelor am utilizat:

- `test()` – pentru definirea cazurilor de testare;
- `request.get()` – pentru transmiterea cererilor HTTP GET;
- `response.status()` – pentru obținerea codului HTTP;
- `response.json()` – pentru citirea răspunsului în format JSON;
- `expect()` – pentru compararea rezultatelor obținute cu cele așteptate;
- `Array.isArray()` – pentru verificarea structurii răspunsului;
- `toBe()` – pentru verificarea valorilor exacte;
- `toContain()` – pentru verificarea apartenenței la lista valorilor permise.

Testele au fost implementate independent, astfel încât fiecare caz de testare să poată fi executat separat.

## 8. Executarea testelor automatizate

Pentru executarea testelor am utilizat următoarea comandă în terminal:

```bash
npx playwright test tests/lab11-sainciuc-beatricie.spec.ts --reporter=line --workers=1
```

În urma executării au fost obținute următoarele rezultate:

```text
Running 10 tests using 1 worker

6 failed
4 passed (21.7s)
```

## 9. Centralizarea rezultatelor

| ID | Scenariu | HTTP așteptat | HTTP obținut | Manual | Automatizat |
|---|---|---|---|---|---|
| TC-API-01 | Status available | 200 | 200 | PASS | PASS |
| TC-API-02 | Status sold | 200 | 200 | PASS | PASS |
| TC-API-03 | Status pending | 200 | 200 | PASS | PASS |
| TC-API-04 | Status invalid | 400 | 200 | FAIL | FAIL |
| TC-API-05 | Parametru lipsă | 400 | 200 | FAIL | FAIL |
| TC-API-06 | Parametru gol | 400 | 200 | FAIL | FAIL |
| TC-API-07 | Status available și sold | 200 | 200 | PASS | PASS |
| TC-API-08 | Status AVAILABLE | 400 | 200 | FAIL | FAIL |
| TC-API-09 | Status cu spații | 400 | 200 | FAIL | FAIL |
| TC-API-10 | Status available și invalid | 400 | 200 | FAIL | FAIL |

### Statistica rezultatelor automatizate

| Indicator | Rezultat |
|---|---|
| Numărul total de teste | 10 |
| Teste pozitive | 4 |
| Teste negative | 6 |
| Teste trecute | 4 |
| Teste eșuate | 6 |
| Procentul testelor trecute | 40% |
| Procentul testelor eșuate | 60% |
| Durata executării | 21,7 secunde |

Rezultatele testării automatizate coincid cu rezultatele testării manuale în ceea ce privește codurile HTTP observate.

## 10. Probleme identificate

### BUG-API-01 – Acceptarea unui statut invalid

**Test asociat:** TC-API-04  
**Severitate propusă:** Medium  
**Prioritate propusă:** High

**Descriere:**

API-ul returnează HTTP 200 atunci când parametrul status conține o valoare invalidă.

**Pași de reproducere:**

1. Se transmite cererea GET /pet/findByStatus?status=invalid.
2. Se verifică răspunsul serverului.

**Rezultat așteptat:** HTTP 400.

**Rezultat actual:** HTTP 200 și o listă goală.

**Impact:** Clientul API-ului nu poate diferenția, doar pe baza codului HTTP, o valoare invalidă de o căutare validă fără rezultate.

**Recomandare:** Validarea parametrului status înainte de efectuarea filtrării.

---

### BUG-API-02 – Lipsa validării parametrului obligatoriu

**Test asociat:** TC-API-05  
**Severitate propusă:** Medium  
**Prioritate propusă:** High

**Descriere:**

API-ul acceptă cererea chiar dacă parametrul obligatoriu status nu este transmis.

**Pași de reproducere:**

1. Se transmite cererea GET /pet/findByStatus.
2. Se verifică răspunsul serverului.

**Rezultat așteptat:** HTTP 400, conform criteriului de validare strictă.

**Rezultat actual:** HTTP 200 și o listă goală.

**Impact:** Cererile incomplete nu sunt semnalate corespunzător clientului.

**Recomandare:** Verificarea existenței parametrului obligatoriu și returnarea unui mesaj de eroare corespunzător.

---

### BUG-API-03 – Acceptarea parametrului status gol

**Test asociat:** TC-API-06  
**Severitate propusă:** Medium  
**Prioritate propusă:** High

**Descriere:**

API-ul acceptă parametrul status fără valoare și poate returna animale cu statutul gol.

**Pași de reproducere:**

1. Se transmite cererea GET /pet/findByStatus?status=.
2. Se verifică răspunsul serverului.

**Rezultat așteptat:** HTTP 400, conform criteriului de validare strictă.

**Rezultat actual:** HTTP 200 și o listă care, în timpul testării manuale, conținea un animal cu statutul gol.

**Impact:** Pot fi returnate date care nu respectă lista statuturilor documentate.

**Recomandare:** Respingerea valorilor goale ale parametrului status.

---

### BUG-API-04 – Lipsa semnalării valorilor cu majuscule

**Test asociat:** TC-API-08  
**Severitate propusă:** Low  
**Prioritate propusă:** Medium

**Descriere:**

API-ul returnează HTTP 200 pentru valoarea AVAILABLE, deși valoarea documentată este available.

**Pași de reproducere:**

1. Se transmite cererea GET /pet/findByStatus?status=AVAILABLE.
2. Se verifică răspunsul serverului.

**Rezultat așteptat:** HTTP 400, conform criteriului de validare strictă.

**Rezultat actual:** HTTP 200 și o listă goală.

**Impact:** Utilizatorul API-ului nu este informat că valoarea transmisă nu corespunde formatului documentat.

**Recomandare:** Validarea exactă a valorilor permise sau documentarea unui comportament alternativ.

---

### BUG-API-05 – Lipsa semnalării valorilor cu spații suplimentare

**Test asociat:** TC-API-09  
**Severitate propusă:** Low  
**Prioritate propusă:** Medium

**Descriere:**

API-ul acceptă o valoare care conține spații suplimentare la început și la sfârșit.

**Pași de reproducere:**

1. Se transmite cererea GET /pet/findByStatus?status=%20available%20.
2. Se verifică răspunsul serverului.

**Rezultat așteptat:** HTTP 400, conform criteriului de validare strictă.

**Rezultat actual:** HTTP 200 și o listă goală.

**Impact:** O valoare introdusă incorect poate fi interpretată ca o căutare fără rezultate.

**Recomandare:** Validarea valorii sau eliminarea spațiilor suplimentare înainte de filtrare, conform comportamentului stabilit pentru API.

---

### BUG-API-06 – Acceptarea combinației dintre valori valide și invalide

**Test asociat:** TC-API-10  
**Severitate propusă:** Medium  
**Prioritate propusă:** High

**Descriere:**

API-ul acceptă o cerere care conține simultan un statut valid și unul invalid.

**Pași de reproducere:**

1. Se transmite cererea GET /pet/findByStatus?status=available,invalid.
2. Se verifică răspunsul serverului.

**Rezultat așteptat:** HTTP 400, conform criteriului de validare strictă.

**Rezultat actual:** HTTP 200 și o listă care conținea animale disponibile.

**Impact:** Clientul API-ului poate considera că toate valorile transmise au fost procesate corect.

**Recomandare:** Validarea fiecărei valori din lista parametrului status înainte de efectuarea filtrării.

## 11. Centralizarea problemelor identificate

| ID | Problemă | Severitate propusă | Prioritate propusă |
|---|---|---|---|
| BUG-API-01 | Acceptarea statutului invalid | Medium | High |
| BUG-API-02 | Lipsa parametrului obligatoriu | Medium | High |
| BUG-API-03 | Acceptarea parametrului gol | Medium | High |
| BUG-API-04 | Acceptarea statutului cu majuscule | Low | Medium |
| BUG-API-05 | Acceptarea statutului cu spații | Low | Medium |
| BUG-API-06 | Acceptarea combinației valide și invalide | Medium | High |

Cele șase probleme reprezintă comportamente observate în șase scenarii diferite de testare negativă. Acestea pot avea o cauză comună, legată de validarea insuficientă a parametrului status.

Deoarece nu am analizat codul sursă al serverului, cauza tehnică exactă nu poate fi confirmată.

Pentru scenariile care nu sunt descrise explicit în documentația Swagger, problemele sunt raportate în raport cu criteriul de validare strictă utilizat în cadrul laboratorului.

## 12. Matricea de trasabilitate

| Cerință | Cazuri de testare | Rezultat |
|---|---|---|
| R1 – Filtrarea după available | TC-API-01 | PASS |
| R2 – Filtrarea după sold | TC-API-02 | PASS |
| R3 – Filtrarea după pending | TC-API-03 | PASS |
| R4 – Validarea statuturilor | TC-API-04, TC-API-06, TC-API-08, TC-API-09, TC-API-10 | FAIL |
| R5 – Parametru obligatoriu | TC-API-05, TC-API-06 | FAIL |
| R6 – Filtrarea după mai multe statuturi | TC-API-07, TC-API-10 | PASS / FAIL |
| R7 – Corectitudinea datelor returnate | TC-API-01, TC-API-02, TC-API-03, TC-API-07 | PASS |

Toate cele șapte cerințe analizate sunt acoperite de cazurile de testare elaborate.

## 13. Limitările testării

Swagger Petstore este un API public, utilizat de mai mulți utilizatori, astfel încât datele returnate se pot modifica între executările testelor.

Testele pozitive automatizate verifică existența unei liste și statuturile elementelor returnate, dar nu impun ca lista să conțină cel puțin un animal.

Testarea a fost realizată asupra comportamentului extern al API-ului, fără acces la implementarea serverului.

## 14. Concluzie

În cadrul laboratorului nr. 11 am studiat modul de funcționare și testare a unui API REST, utilizând Swagger UI și Playwright.

Am analizat documentația endpoint-ului GET /pet/findByStatus, am elaborat 10 cazuri de testare, dintre care 4 pozitive și 6 negative, și le-am executat atât manual, cât și automatizat.

În urma testării automatizate, 4 teste au trecut cu succes, iar 6 teste au eșuat. Testele pozitive au demonstrat că API-ul respectă criteriile verificate pentru filtrarea după statuturile valide. Testele negative au evidențiat diferențe între comportamentul așteptat și cel obținut în cazul validării parametrului status.

Prin realizarea acestei lucrări am înțeles mai bine importanța testării API-urilor, verificarea codurilor de răspuns HTTP, elaborarea cazurilor de testare pozitive și negative, precum și automatizarea acestora folosind Playwright.

De asemenea, am observat că testarea automatizată permite repetarea rapidă a verificărilor și identificarea problemelor de funcționalitate și validare a datelor.