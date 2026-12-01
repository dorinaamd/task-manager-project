# Strategia de Testare — Practice Software Testing (Toolshop) & Daybreak Tasks

**Autor:** Alexandru Cucobco (`alexandru-cucobco`) · **Curs:** Testarea Software — ASEM (Lab 8 & Lab 9)

---

## Fișa site-ului (Site Card — din Laboratorul 7)

| Câmp | Detalii |
|---|---|
| **Site și adresă** | Practice Software Testing — Toolshop v5.0 (`https://practicesoftwaretesting.com/`) |
| **Autor** | Alexandru Cucobco |
| **Funcționalități (6)** | 1. Căutare produse după cuvânt cheie în catalog;<br>2. Filtrare produse după interval de preț (slider), categorie (`Hand Tools`, `Power Tools`, `Other`) și brand;<br>3. Sortare catalog (`Name A–Z / Z–A`, `Price Low–High / High–Low`);<br>4. Pagina de detalii produs, verificare stoc (`Out of stock`) și selecție cantitate;<br>5. Coș de cumpărături (adăugare produs, actualizare cantitate, eliminare produs, recalculare total);<br>6. Autentificare / Înregistrare (`/auth/login`, `/auth/register`) și parcurgerea pașilor de Checkout. |
| **Conturi și limite** | Sesiune de vizitator neautentificat și conturi sintetice de test create pe `/auth/register` (fără date reale). **Interzis:** folosirea cardurilor bancare reale, a datelor personale reale (adrese, numere de telefon, parole reale) și rularea testelor de suprasolicitare (load/stress/flood) asupra API-ului public `https://api.practicesoftwaretesting.com`. |

### Lista mea din Laboratorul 7 (repetată aici)

1. **[Constatare L7-I1 · Pagina principală · Lighthouse Desktop vs Mobile]:** În fereastră Incognito pe Desktop, scorurile pe două rulări consecutive au fost Performance `94–96`, Accessibility `95`, Best Practices `78`, SEO `92`, dar pe Mobile Performance a scăzut la `79–82`. În auditul Accessibility apare eșecul *Heading elements are not in a sequentially-descending order* pe titlurile produselor (`<h5 data-test="product-name">Combination Pliers</h5>` fără niveluri `h2`–`h4` anterioare).
2. **[Defect L7-B1 · Pagina Coș (`/checkout`) · Butonul de eliminare produs (`X`) nu are focus vizibil clar și nu răspunde consecvent la activarea din tastatură · La parcurgerea exclusivă cu Tab]:** Fluxul `Catalog → Combination Pliers → Add to cart → Cart` poate fi parcurs din tastatură, însă controlul de ștergere a liniei din coș este greu de localizat vizual la `Tab` și blochează corectarea rapidă a coșului fără mouse.
3. **[Defect L7-B2 · Catalog produse · Panoul de filtre și slider-ul de preț îngustează excesiv afișarea pe lățimea de 320 px · În Device Mode la 320 px]:** La `375 px` catalogul se încadrează fără derulare orizontală, dar la `320 px` slider-ul `ngx-slider` și etichetele lungi din filtre comprimă spațiul și împing lista de produse mult sub primul ecran.
4. **[Constatare / Defect L7-B3 · Consolă DevTools (Chrome și Firefox) · Apelul `GET /users/me` returnează `401 Unauthorized` și erori în consolă la accesarea coșului ca vizitator neautentificat]:** Comportamentul se reproduce identic în Google Chrome și Mozilla Firefox în sesiuni private.
5. **[Întrebare deschisă L7-Q1 · Performanță Mobile & Produse fără stoc]:** Care este pragul minim obligatoriu agreat de echipă pentru scorul Lighthouse Performance pe mobil (de exemplu `≥ 80` sau `≥ 85`) și dacă produsele epuizate (`Long Nose Pliers — Out of stock`) trebuie excluse automat la aplicarea filtrului de preț sau păstrate în listă cu eticheta dezactivată?

---

## A · Strategia de Testare — Practice Software Testing (Toolshop)

### 1. Scop și domeniu (Goal and scope)
Verificăm că descoperirea produselor (căutare, filtrare, sortare), pagina de produs și regulile de stoc, coșul de cumpărături, autentificarea și fluxul de Checkout respectă specificațiile funcționale și trec verificările rapide de calitate (accesibilitate, responsive și compatibilitate cross-browser).
**Niciodată în domeniu (Never in scope):** infrastructura de găzduire și serverele `api.practicesoftwaretesting.com`, procesarea plăților bancare reale, panoul intern de administrare back-office și paginile externe din subsolul site-ului (depozitul GitHub `testsmith-io`, Unsplash, BarnImages).

### 2. Tehnici de testare (Techniques)
- **Equivalence Partitioning (EP) și Boundary Value Analysis (BVA)** pe fiecare câmp de intrare cu limite numerice sau de lungime: câmpul de cantitate pe pagina produsului și în coș, slider-ul de preț și câmpurile formularului `/auth/register` (parolă, cod poștal, dată a nașterii).
- **Tabel de decizie (Decision Table)** pentru regulile de autentificare, validarea formularului de checkout și combinațiile dintre filtre (categorie × interval de preț × disponibilitate în stoc).
- **Tranziții de stare (State Transitions)** pentru ciclul de viață al coșului și al comenzii (`Coș gol → Produs adăugat → Cantitate actualizată → Produs eliminat → Autentificare Checkout → Adresă → Plată simulată → Confirmare`).
- **Pairwise Testing** pentru acoperirea eficientă a combinațiilor `Browser × Rezoluție ecran × Stare utilizator (vizitator vs autentificat)`.
- **Testare exploratorie cronometrată (Time-boxed Exploratory)** la fiecare funcționalitate nouă sau modificare de interfață.

### 3. Niveluri și tipuri (Levels and types)
- **Nivel:** Testare la nivel de sistem (System Testing) prin interfața web (UI), completată cu inspecția răspunsurilor HTTP în DevTools Network/Console.
- **Tipuri funcționale:** Smoke testing pe fluxul principal de cumpărare, testare funcțională pozitivă și negativă, testare de confirmare (re-testing) pentru defectele remediate și regresie pe coș/checkout.
- **Patru verificări nefuncționale obligatorii la fiecare lansare:** (1) audit Lighthouse în mod Incognito (Accessibility `≥ 90` pe paginile principale), (2) parcurgere exclusivă din tastatură (`Tab`, `Shift+Tab`, `Enter`, `Space`) cu focus vizibil pe fluxul de cumpărare, (3) verificare responsive la `375 px` și `320 px` (fără text tăiat, suprapuneri sau scroll orizontal), (4) comparare într-un al doilea browser (același comportament și aspect în Chrome și Firefox).

### 4. Mediu și date de test (Environment and data)
- **Mediu și browsere:** Aplicația demonstrativă publică rulată pe versiunile curente stabile de **Google Chrome** și **Mozilla Firefox** (Desktop), în ferestre private/Incognito fără extensii active, cu curățarea `localStorage` / `sessionStorage` înaintea fiecărei suite.
- **Date permise:** Conturi sintetice de test, adrese fictive și produse existente în catalogul demonstrativ (atât produse în stoc, cât și produse `Out of stock`).
- **Date interzise:** Credențiale personale reale, numere reale de card bancar, adrese/telefoane reale ale unor persoane fizice și scripturi automate de trafic intens pe mediul partajat.

### 5. Instrumente (Tools)
- **Git și GitHub** (ramuri dedicate și Pull Requests) pentru versionarea documentelor de testare (`Markdown`) și a rapoartelor de defecte.
- **Tabele Markdown / foi de calcul** pentru cazurile de test și evidența execuției.
- **Chrome DevTools și Firefox Developer Tools** (Lighthouse, Console, Network, Device Mode) pentru diagnosticare, măsurători nefuncționale și capturi de ecran.
- **Playwright** pentru automatizarea testelor de regresie UI și API în etapele ulterioare ale proiectului.

### 6. Priorități și reguli (Priorities and rules)
- **Ordinea de prioritizare:** (1) integritatea coșului de cumpărături și a calculului de preț/cantitate, (2) fluxul de autentificare și finalizare Checkout, (3) validarea stocului și a formularelor, (4) accesibilitatea cu tastatura și absența erorilor critice în consolă, (5) căutarea, filtrarea, sortarea și afișarea pe ecrane înguste.
- **Reguli care nu se încalcă niciodată:** Nicio versiune nu este acceptată cu un defect `Critical` deschis; orice verificare nefuncțională picată în ciclul anterior devine obligatorie la retestare; fiecare defect raportat trebuie să conțină titlu de forma `Unde · Ce · Când`, pași reproductibili, rezultat așteptat vs obținut și dovadă. Această strategie este revizuită la fiecare etapă majoră a proiectului.

---

## Adaptarea Strategiei pentru Aplicația din Laboratorul 9 — Daybreak Tasks

Începând cu Laboratorul 9, aceeași disciplină strategică se aplică aplicației locale React + TypeScript **Daybreak Tasks** (`http://localhost:5173/`), evaluată atât prin testare black-box în browser, cât și prin citirea codului sursă (`white-box root-cause analysis` în `src/`):

| Secțiune Strategie | Alegere concretă pentru Daybreak Tasks |
|---|---|
| **1. Scop și domeniu** | Verificarea celor **6 funcționalități** (`Add`, `Delete`, `Edit`, `Mark complete/incomplete`, `Filter by category`, `Sort by importance`) și a celor **6 cerințe de produs** din `README.md` (`Title` și `Importance` obligatorii; `Description` și `Category` opționale; valori implicite `completed = false`, `Importance = Medium`, `Category = Work`; titlu cu majusculă inițială). **Niciodată în domeniu:** autentificare multi-utilizator, sincronizare server/backend (aplicația este exclusiv front-end) și compatibilitate cu browsere scoase din suport (IE11). |
| **2. Tehnici** | **EP + BVA** pe câmpul `Title` (șir gol `""`, doar spații `"   "`, 1 caracter, literă mică vs majusculă, text foarte lung); **Tabel de decizie** pe crearea și editarea sarcinilor (valori implicite vs modificate); **Tranziții de stare** pe starea sarcinii (`Incomplete ↔ Completed`, `Vizualizare → Edit → Save Changes / Cancel`, `Refresh localStorage`); **Testare exploratorie + inspecție cod sursă (`src/`)** pentru localizarea liniei exacte a fiecărui defect. |
| **3. Niveluri și tipuri** | Nivel de sistem (UI în browser) + analiză statică a componentelor React (`App.tsx`, `TaskForm.tsx`, `TaskList.tsx`, `Task.ts`). Teste funcționale (pozitive, negative, regresie, persistență `localStorage`) și verificări rapide de accesibilitate/UI (tastatură, cursoare CSS, responsive la `375 px` / `320 px`, Chrome vs Firefox). |
| **4. Mediu și date** | Server local Vite (`npm run dev` pe `http://localhost:5173/`), Node.js LTS, Chrome și Firefox cu golirea cheii `localStorage.tasks` înaintea fiecărui set de teste. Date sintetice: sarcini cu titluri identice (pentru verificarea unicității la ștergere), descrieri opționale goale/pline și toate valorile `Low` / `Medium` / `High` și `Work` / `Social` / `Home` / `Hobby`. |
| **5. Instrumente** | VS Code (căutare în cod cu `Ctrl+Shift+F` / `Cmd+Shift+F`), Git și GitHub (`docs/alexandru-cucobco/bug-reports.md` pe branch dedicat și Pull Request), Chrome DevTools (Application → Local Storage, Console) și Playwright (`tests/alexandru-cucobco.spec.ts`). |
| **6. Priorități și reguli** | Se testează primele **Delete** și **Edit** deoarece prezintă cel mai mare risc de pierdere sau corupere silențioasă a datelor utilizatorului, urmate de **Add & validarea câmpurilor obligatorii**, **Sort**, **Complete/Persistence** și **Filter**. Fiecare raport de bug din `bug-reports.md` include toate cele 9 câmpuri standard și nota `Root cause (from code):` cu fișierul și funcția exactă din `src/`. |
