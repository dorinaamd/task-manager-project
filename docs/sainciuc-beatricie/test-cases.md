# Laboratorul nr. 10 – Elaborarea și automatizarea cazurilor de testare

**Student:** Sainciuc Beatricie  
**Disciplina:** Testare software  
**Aplicația testată:** Daybreak Tasks

## 1. Scopul lucrării

Scopul lucrării este elaborarea și executarea cazurilor de testare pentru aplicația Daybreak Tasks, verificarea respectării cerințelor funcționale și automatizarea testelor cu ajutorul instrumentului Playwright.

Prin această lucrare am urmărit identificarea erorilor aplicației și compararea rezultatelor obținute în urma testării manuale și automatizate.

## 2. Instrumente utilizate

- Visual Studio Code
- Google Chrome
- React și TypeScript
- Node.js și npm
- Playwright
- Chromium
- Git și GitHub

## 3. Cerințele aplicației

| ID | Descrierea cerinței |
|---|---|
| R1 | Titlul și importanța sunt obligatorii. |
| R2 | Descrierea și categoria sunt opționale. |
| R3 | O sarcină nouă este implicit nefinalizată. |
| R4 | Importanța implicită este Medium. |
| R5 | Categoria implicită este Work. |
| R6 | Titlul trebuie să înceapă cu majusculă. |

## 4. Pregătirea mediului de testare

Pentru realizarea laboratorului am actualizat proiectul și am creat o ramură separată cu denumirea `lab-10-sainciuc-beatricie`, pornind de la versiunea disponibilă în `origin/main`.

Am instalat dependențele proiectului utilizând comanda:

```bash
npm ci
```

Pentru pornirea aplicației am utilizat comanda:

```bash
npm run dev
```

Aplicația a fost accesată la adresa:

http://localhost:5173/

## 5. Cazuri de testare manuală

### TC-1.1 – Crearea unei sarcini cu date valide

- **Cerința:** R1
- **Tipul testului:** Pozitiv
- **Precondiții:** Aplicația este pornită.

**Pași de executare:**

1. Introducem titlul „Pregatire examen”.
2. Introducem descrierea „Repetarea lectiilor”.
3. Selectăm importanța High.
4. Selectăm categoria Work.
5. Apăsăm butonul Create Task.

**Rezultat așteptat:** Sarcina este creată și afișată cu toate datele introduse.

**Rezultat obținut:** Sarcina a fost creată și afișată corect.

**Status:** PASS

### TC-1.2 – Crearea unei sarcini fără titlu

- **Cerința:** R1
- **Tipul testului:** Negativ
- **Precondiții:** Aplicația este pornită.

**Pași de executare:**

1. Lăsăm câmpul pentru titlu gol.
2. Introducem descrierea „Test fara titlu”.
3. Selectăm importanța Medium.
4. Selectăm categoria Work.
5. Apăsăm butonul Create Task.

**Rezultat așteptat:** Aplicația nu permite crearea sarcinii fără titlu.

**Rezultat obținut:** Sarcina a fost creată fără titlu.

**Status:** FAIL

### TC-1.3 – Crearea unei sarcini cu titlul format doar din spații

- **Cerința:** R1
- **Tipul testului:** Negativ
- **Precondiții:** Aplicația este pornită.

**Pași de executare:**

1. Introducem cinci spații în câmpul pentru titlu.
2. Introducem descrierea „Test titlu cu spatii”.
3. Selectăm importanța Medium.
4. Selectăm categoria Work.
5. Apăsăm butonul Create Task.

**Rezultat așteptat:** Aplicația respinge titlul format doar din spații.

**Rezultat obținut:** Sarcina a fost creată fără un titlu vizibil.

**Status:** FAIL

### TC-2.1 – Crearea unei sarcini fără descriere

- **Cerința:** R2
- **Tipul testului:** Pozitiv
- **Precondiții:** Aplicația este pornită.

**Pași de executare:**

1. Introducem titlul „Citire carte”.
2. Lăsăm câmpul pentru descriere gol.
3. Selectăm importanța Low.
4. Selectăm categoria Hobby.
5. Apăsăm butonul Create Task.

**Rezultat așteptat:** Sarcina este creată fără descriere.

**Rezultat obținut:** Sarcina a fost creată corect, fără descriere.

**Status:** PASS

### TC-2.2 – Crearea unei sarcini fără selectarea explicită a categoriei

- **Cerința:** R2
- **Tipul testului:** Pozitiv
- **Precondiții:** Formularul are valorile implicite.

**Pași de executare:**

1. Introducem titlul „Cumparaturi”.
2. Introducem descrierea „Produse alimentare”.
3. Selectăm importanța High.
4. Nu modificăm categoria implicită.
5. Apăsăm butonul Create Task.

**Rezultat așteptat:** Sarcina este creată fără selectarea manuală a categoriei.

**Rezultat obținut:** Sarcina a fost creată cu categoria Work.

**Status:** PASS

### TC-3.1 – Verificarea stării implicite a unei sarcini noi

- **Cerința:** R3
- **Tipul testului:** Pozitiv
- **Precondiții:** Aplicația este pornită.

**Pași de executare:**

1. Introducem titlul „Invatare engleza”.
2. Introducem descrierea „Test stare initiala”.
3. Selectăm importanța Medium.
4. Selectăm categoria Hobby.
5. Apăsăm butonul Create Task.
6. Verificăm starea sarcinii create.

**Rezultat așteptat:** Sarcina este nefinalizată, iar butonul Mark Done este disponibil.

**Rezultat obținut:** Sarcina a fost afișată ca nefinalizată, cu butonul Mark Done.

**Status:** PASS

### TC-4.1 – Verificarea importanței implicite

- **Cerința:** R4
- **Tipul testului:** Pozitiv
- **Precondiții:** Formularul are valorile implicite.

**Pași de executare:**

1. Introducem titlul „Proiect facultate”.
2. Introducem descrierea „Test importanta implicita”.
3. Nu modificăm valoarea implicită a importanței.
4. Selectăm categoria Social.
5. Apăsăm butonul Create Task.

**Rezultat așteptat:** Sarcina este creată cu importanța Medium.

**Rezultat obținut:** Importanța Medium a fost atribuită corect.

**Status:** PASS

### TC-5.1 – Verificarea categoriei implicite

- **Cerința:** R5
- **Tipul testului:** Pozitiv
- **Precondiții:** Formularul are valorile implicite.

**Pași de executare:**

1. Introducem titlul „Trimitere email”.
2. Introducem descrierea „Test categorie implicita”.
3. Selectăm importanța Low.
4. Nu modificăm categoria implicită.
5. Apăsăm butonul Create Task.

**Rezultat așteptat:** Sarcina este creată cu categoria Work.

**Rezultat obținut:** Categoria Work a fost atribuită corect.

**Status:** PASS

### TC-6.1 – Transformarea primei litere în majusculă

- **Cerința:** R6
- **Tipul testului:** Pozitiv
- **Precondiții:** Aplicația este pornită.

**Pași de executare:**

1. Introducem titlul „plimbare in parc”.
2. Introducem descrierea „Test majuscula”.
3. Selectăm importanța Medium.
4. Selectăm categoria Hobby.
5. Apăsăm butonul Create Task.

**Rezultat așteptat:** Titlul este afișat sub forma „Plimbare in parc”.

**Rezultat obținut:** Prima literă a titlului a fost transformată automat în majusculă.

**Status:** PASS

### TC-6.2 – Titlul cu spații înaintea primei litere

- **Cerința:** R6
- **Tipul testului:** Negativ
- **Precondiții:** Aplicația este pornită.

**Pași de executare:**

1. Introducem trei spații urmate de textul „curatenie in casa”.
2. Introducem descrierea „Test majuscula dupa spatii”.
3. Selectăm importanța High.
4. Selectăm categoria Home.
5. Apăsăm butonul Create Task.

**Rezultat așteptat:** Aplicația elimină spațiile inițiale și transformă prima literă în majusculă sau respinge titlul nevalid.

**Rezultat obținut:** Sarcina a fost creată, însă prima literă vizibilă a titlului a rămas mică.

**Status:** FAIL

## 6. Rezultatele testării manuale

| ID test | Cerința | Denumirea testului | Status |
|---|---|---|---|
| TC-1.1 | R1 | Crearea unei sarcini cu date valide | PASS |
| TC-1.2 | R1 | Crearea unei sarcini fără titlu | FAIL |
| TC-1.3 | R1 | Titlu format doar din spații | FAIL |
| TC-2.1 | R2 | Crearea unei sarcini fără descriere | PASS |
| TC-2.2 | R2 | Crearea fără selectarea explicită a categoriei | PASS |
| TC-3.1 | R3 | Verificarea stării implicite | PASS |
| TC-4.1 | R4 | Verificarea importanței implicite | PASS |
| TC-5.1 | R5 | Verificarea categoriei implicite | PASS |
| TC-6.1 | R6 | Transformarea primei litere în majusculă | PASS |
| TC-6.2 | R6 | Spații înaintea primei litere | FAIL |

### Statistica testării manuale

- Numărul total de teste: 10
- Teste trecute: 7
- Teste eșuate: 3
- Procentul testelor trecute: 70%
- Procentul testelor eșuate: 30%

## 7. Testarea automatizată

Pentru automatizarea cazurilor de testare am utilizat instrumentul Playwright și limbajul TypeScript.

Am creat fișierul:

`tests/lab10-sainciuc-beatricie.spec.ts`

În acest fișier am implementat toate cele 10 cazuri de testare executate anterior manual.

Am utilizat următoarele elemente:

- `test()` pentru definirea cazurilor de testare;
- `expect()` pentru verificarea rezultatelor;
- `test.beforeEach()` pentru pregătirea aplicației înaintea fiecărui test;
- `page.goto()` pentru accesarea aplicației;
- `getByPlaceholder()` pentru identificarea câmpurilor;
- `getByRole()` pentru identificarea butoanelor;
- `getByText()` pentru verificarea textului afișat;
- `selectOption()` pentru selectarea importanței și categoriei;
- `toBeVisible()` pentru verificarea vizibilității elementelor;
- `toHaveCount()` pentru verificarea numărului de elemente;
- `toHaveValue()` pentru verificarea valorilor implicite.

Am implementat și funcția `createTask()`, care permite reutilizarea pașilor necesari pentru crearea unei sarcini.

Înaintea fiecărui test este curățat localStorage, pentru ca testele să fie independente și să nu fie influențate de datele create anterior.

## 8. Executarea testelor automatizate

La prima executare a testelor, Playwright nu a putut porni browserul Chromium, deoarece versiunea necesară a acestuia nu era instalată.

Pentru rezolvarea problemei am utilizat comanda:

```bash
npx playwright install chromium
```

După instalarea browserului am executat testele utilizând comanda:

```bash
npx playwright test tests/lab10-sainciuc-beatricie.spec.ts --reporter=line --workers=1
```

În urma executării am obținut următoarele rezultate:

```text
Running 10 tests using 1 worker

3 failed
7 passed (25.9s)
```

Problema inițială de instalare a browserului a fost o problemă a mediului de testare, nu un bug al aplicației.

## 9. Rezultatele testării automatizate

| ID test | Cerința | Denumirea testului | Status |
|---|---|---|---|
| TC-1.1 | R1 | Crearea unei sarcini cu date valide | PASS |
| TC-1.2 | R1 | Crearea unei sarcini fără titlu | FAIL |
| TC-1.3 | R1 | Titlu format doar din spații | FAIL |
| TC-2.1 | R2 | Crearea unei sarcini fără descriere | PASS |
| TC-2.2 | R2 | Crearea fără selectarea explicită a categoriei | PASS |
| TC-3.1 | R3 | Verificarea stării implicite | PASS |
| TC-4.1 | R4 | Verificarea importanței implicite | PASS |
| TC-5.1 | R5 | Verificarea categoriei implicite | PASS |
| TC-6.1 | R6 | Transformarea primei litere în majusculă | PASS |
| TC-6.2 | R6 | Spații înaintea primei litere | FAIL |

### Statistica testării automatizate

- Numărul total de teste: 10
- Teste trecute: 7
- Teste eșuate: 3
- Procentul testelor trecute: 70%
- Procentul testelor eșuate: 30%
- Durata executării: 25,9 secunde
- Browser utilizat: Chromium

## 10. Analiza testelor eșuate

### TC-1.2 – Crearea unei sarcini fără titlu

Testul verifică dacă aplicația împiedică adăugarea unei sarcini fără titlu.

Rezultatul din Playwright:

```text
Expected: 0
Received: 1
```

Testul aștepta să nu existe nicio sarcină creată, însă aplicația a permis adăugarea acesteia.

### TC-1.3 – Titlul format doar din spații

Testul verifică dacă aplicația respinge titlurile formate doar din spații.

Rezultatul din Playwright:

```text
Expected: 0
Received: 1
```

Aplicația a permis crearea sarcinii, deși titlul introdus nu era valid.

### TC-6.2 – Spații înaintea primei litere

Testul verifică dacă aplicația normalizează titlul care conține spații înaintea primei litere sau respinge titlul nevalid.

Rezultatul din Playwright:

```text
Expected: visible
Error: element(s) not found
```

Testul nu a identificat titlul „Curatenie in casa”, deoarece aplicația a creat sarcina fără să transforme prima literă vizibilă în majusculă, comportament observat și în timpul testării manuale.

## 11. Compararea testării manuale și automatizate

| ID test | Testare manuală | Testare automatizată |
|---|---|---|
| TC-1.1 | PASS | PASS |
| TC-1.2 | FAIL | FAIL |
| TC-1.3 | FAIL | FAIL |
| TC-2.1 | PASS | PASS |
| TC-2.2 | PASS | PASS |
| TC-3.1 | PASS | PASS |
| TC-4.1 | PASS | PASS |
| TC-5.1 | PASS | PASS |
| TC-6.1 | PASS | PASS |
| TC-6.2 | FAIL | FAIL |

Rezultatele testării manuale și automatizate coincid în toate cele 10 cazuri de testare.

Testarea automatizată a confirmat problemele identificate anterior prin testarea manuală.

## 12. Erorile identificate

### BUG-01 – Validarea incorectă a titlului obligatoriu

- **Cerința afectată:** R1
- **Teste asociate:** TC-1.2 și TC-1.3
- **Severitate propusă:** Medium
- **Status:** Open

**Descriere:** Aplicația permite crearea sarcinilor fără titlu sau cu titlul format doar din spații.

**Rezultat așteptat:** Sarcinile cu titlu nevalid nu trebuie create.

**Rezultat obținut:** Sarcinile sunt create fără un titlu vizibil.

**Cauză posibilă:** Lipsa unei validări corespunzătoare a titlului înaintea creării sarcinii.

**Soluție propusă:** Utilizarea metodei `trim()` pentru eliminarea spațiilor inutile și verificarea dacă titlul este gol înainte de crearea sarcinii.

### BUG-02 – Formatarea incorectă a titlului cu spații inițiale

- **Cerința afectată:** R6
- **Test asociat:** TC-6.2
- **Severitate propusă:** Low
- **Status:** Open

**Descriere:** Dacă titlul conține spații înaintea primei litere, aceasta nu este transformată în majusculă.

**Rezultat așteptat:** Titlul trebuie normalizat și trebuie să înceapă cu majusculă sau să fie respins dacă este nevalid.

**Rezultat obținut:** Prima literă vizibilă a titlului rămâne mică.

**Cauză posibilă:** Transformarea primului caracter în majusculă fără eliminarea prealabilă a spațiilor.

**Soluție propusă:** Aplicarea metodei `trim()` înainte de transformarea primei litere în majusculă.

Cele trei teste eșuate au fost grupate în două buguri de comportament, deoarece testele TC-1.2 și TC-1.3 verifică aceeași problemă de validare.

## 13. Avantajele testării automatizate

În urma realizării laboratorului am observat următoarele avantaje ale testării automatizate:

- Reducerea timpului necesar pentru repetarea testelor.
- Executarea testelor în condiții similare.
- Verificarea automată a rezultatelor.
- Identificarea rapidă a erorilor.
- Posibilitatea repetării testelor după modificarea aplicației.
- Compararea rezultatelor cu cele obținute prin testarea manuală.

## 14. Limitările testării

În cadrul acestei lucrări am verificat cerințele R1–R6 prin cele 10 cazuri de testare elaborate.

Caracterul obligatoriu al importanței nu a fost verificat separat prin transmiterea unei valori absente, deoarece formularul oferă implicit valoarea Medium.

Caracterul opțional al categoriei a fost verificat prin păstrarea valorii implicite Work, fără selectarea manuală a unei categorii.

Testarea nu acoperă toate funcționalitățile aplicației, ci scenariile definite pentru această lucrare.

Codul sursă al aplicației nu a fost modificat pentru corectarea erorilor identificate.

## 15. Fișierele realizate

- `docs/sainciuc-beatricie/test-cases.md` – documentația cazurilor de testare și rezultatele obținute.
- `tests/lab10-sainciuc-beatricie.spec.ts` – codul celor 10 teste automatizate.

## 16. Concluzie

În cadrul laboratorului nr. 10 am elaborat și executat 10 cazuri de testare manuală pentru aplicația Daybreak Tasks, pe baza cerințelor funcționale R1–R6.

Ulterior, am automatizat toate cele 10 cazuri de testare utilizând Playwright și TypeScript.

În urma testării manuale și automatizate am obținut aceleași rezultate: 7 teste trecute și 3 teste eșuate. Am identificat două probleme de comportament legate de validarea și formatarea titlului sarcinilor.

Prin realizarea acestei lucrări am înțeles mai bine modul de elaborare a cazurilor de testare, utilizarea instrumentului Playwright, verificarea rezultatelor și importanța automatizării în procesul de testare software.