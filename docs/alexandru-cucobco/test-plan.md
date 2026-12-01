# Plan de Testare, DoR, DoD și Întrebări Deschise

**Autor:** Alexandru Cucobco (`alexandru-cucobco`) · **Curs:** Testarea Software — ASEM (Lab 8 & Lab 9)

---

## B · Planul de Testare — Practice Software Testing (Toolshop v5.0), Sprint 16–20 Noiembrie 2026

**Nume:** Alexandru Cucobco · **Aplicație țintă (Lab 7 / Lab 8):** `https://practicesoftwaretesting.com/`

### 1. Domeniu (Scope — IN și OUT)

- **IN (inclus în acest sprint):**
  - Căutarea produselor după cuvânt cheie, filtrarea după categorie (`Hand Tools`, `Power Tools`, `Other`), brand și interval de preț, precum și sortarea catalogului (`A–Z`, `Z–A`, `Price Low–High`, `Price High–Low`);
  - Pagina de detalii a produsului, validarea cantității și comportamentul produselor fără stoc (`Long Nose Pliers — Out of stock`);
  - Coșul de cumpărături: adăugare produse, modificare cantitate, eliminare produs (`X`) și recalcularea totalului;
  - Autentificarea la `/auth/login`, înregistrarea contului de test la `/auth/register` și parcurgerea pașilor de Checkout;
  - Cele patru verificări nefuncționale din Strategie pe paginile principale, produs și coș: Lighthouse (Desktop și Mobile), operare exclusivă din tastatură, rezoluții mobile (`375 px` și `320 px`) și comparare Chrome vs Firefox.

- **OUT (exclus din acest sprint, cu motiv explicit):**
  - **Procesarea plăților bancare reale și rambursările** — aplicația este un mediu demonstrativ fără procesator financiar real;
  - **Panoul de administrare (`/admin`) și modificarea catalogului în backend** — în afara fluxului public de cumpărător vizat în acest sprint;
  - **Validarea unui timp limită obligatoriu de încărcare pe mobil și regula de ascundere automată a produselor fără stoc în filtre** — întrebări deschise din Laboratorul 7 (`L7-Q1`) pentru care nu există încă un prag numeric agreat de echipă;
  - **Paginile externe din subsolul site-ului (GitHub `testsmith-io`, Unsplash, BarnImages)** — domenii externe în afara controlului proiectului;
  - **Testarea pe telefoane fizice reale în orientare landscape** — lipsă dispozitive dedicate în laborator (se acoperă doar emularea DevTools portret la `375 px` și `320 px`).

### 2. Risc și ordine de testare (Risk and order)

Ordinea de execuție este stabilită după `Risc = Probabilitate × Impact` (nu după ordinea meniului din aplicație):

| Funcționalitate / Arie verificată | Probabilitate (H/M/L) | Impact (H/M/L) | Ordine | Justificare |
|---|---|---|---|---|
| Coș de cumpărături (adăugare, cantitate, eliminare produs, calcul total) | H | H | **1** | Orice eroare alterează comanda sau prețul final; în Lab 7 s-au observat deja probleme la ștergere și erori de sesiune pe coș (`L7-B1`, `L7-B3`). |
| Autentificare și fluxul Checkout în pași | M | H | **2** | Calea critică de conversie: un blocaj la login sau adresă oprește finalizarea tuturor comenzilor. |
| Operare exclusivă din tastatură pe Coș și Checkout (focus și buton `X`) | H | M | **3** | A picat deja în verificarea din Lab 7 (`L7-B1`), deci probabilitatea este Mare; impactul este Mediu deoarece utilizatorii cu mouse pot continua. |
| Pagină detalii produs, limite cantitate și stare `Out of stock` | M | H | **4** | Permiterea adăugării unui produs epuizat (`Long Nose Pliers`) sau a unei cantități `≤ 0` produce comenzi invalide. |
| Căutare, filtrare combinată (preț + categorie) și sortare catalog | M | M | **5** | Afișarea unor rezultate ordonate greșit îngreunează alegerea produsului, dar nu blochează adăugarea în coș și plata. |
| Afișare responsive (`375 px` / `320 px`) și consistență Chrome vs Firefox | H | L | **6** | În Lab 7 s-a observat comprimarea filtrelor la `320 px` (`L7-B2`); impact preponderent vizual pe ecrane foarte înguste. |

### 3. Abordare (Approach)

Urmează Strategia de testare: aplicăm **State Transitions** pe stările coșului și ale comenzii, **EP + BVA** pe câmpul de cantitate (`0`, `1`, `2`, `99`, valori negative) și pe formularul `/auth/register`, **Decision Table** pe combinațiile de filtre și validarea la Checkout, plus o sesiune exploratorie cronometrată de 30 de minute pe tranziția vizitator neautentificat → autentificare în Checkout.
**Două verificări preluate direct din lista Laboratorului 7:** (1) se re-execută integral parcursul exclusiv din tastatură pe `/checkout` pentru verificarea vizibilității focusului și a activării butonului de ștergere (`L7-B1`), și (2) se inspectează layout-ul slider-ului de preț la `320 px` / `375 px` împreună cu apelul `GET /users/me` (`401`) din Consolă în Chrome și Firefox (`L7-B2`, `L7-B3`).

### 4. Mediu și date de test (Environment and data)

- **Browsere:** Google Chrome `131` și Mozilla Firefox `133` pe macOS/Desktop, rulate în ferestre private/Incognito fără extensii (versiunile exacte notate în jurnalul rulării).
- **Conturi:** Un cont sintetic înregistrat pentru sprint (`alex.qa.sprint@example.test`) și sesiune de vizitator neautentificat; `localStorage` și coșul sunt golite înaintea fiecărui set de teste.
- **Date pregătite:** Două produse în stoc cu prețuri distincte (`Combination Pliers` — `$14.15`, `Bolt Cutters` — `$48.41`), un produs epuizat (`Long Nose Pliers` — `$14.24`, `Out of stock`), valori de frontieră pentru cantitate (`0`, `1`, `2`, `99`) și date fictive de livrare (`Str. Studenților 9, Chișinău, MD-2004`).

### 5. Cine și când (Who and when)

| Dată | Responsabil | Grup de funcționalități și activități planificate |
|---|---|---|
| **Luni, 16 Nov 2026** | Alexandru Cucobco | Coș de cumpărături (tranziții de stare, recalculare total) și verificare `Out of stock` / cantitate (EP + BVA) — Ordinea 1 și 4. |
| **Marți, 17 Nov 2026** | Alexandru Cucobco | Autentificare, înregistrare și fluxul complet de Checkout (Decision Table + 30 min exploratoriu) — Ordinea 2. |
| **Miercuri, 18 Nov 2026** | Alexandru Cucobco | Re-rulare navigare exclusivă cu tastatura pe Coș/Checkout (`L7-B1`) și audituri Lighthouse Desktop + Mobile (`L7-I1`) — Ordinea 3. |
| **Joi, 19 Nov 2026** | Alexandru Cucobco | Căutare, filtrare, sortare catalog, verificare la `375 px` / `320 px` (`L7-B2`) și comparare Chrome vs Firefox (`L7-B3`) — Ordinea 5 și 6. |
| **Vineri, 20 Nov 2026** | Alexandru Cucobco | Retestarea defectelor raportate, consolidarea jurnalului de dovezi și verificarea criteriilor de ieșire. |

### 6. Riscuri pentru desfășurarea planului (Risks to the plan)

1. **Indisponibilitatea temporară sau resetarea bazei de date a API-ului public (`api.practicesoftwaretesting.com`) în timpul testării:** poate întrerupe fluxul de autentificare și coș. **Măsură de atenuare:** păstrăm datele contului sintetic într-un șablon rapid pentru recreare în sub 2 minute și executăm verificările de UI/responsive până la revenirea serviciului.
2. **Publicarea unui build nou al aplicației demonstrative la mijlocul sprintului:** poate invalida rezultatele deja înregistrate. **Măsură de atenuare:** consemnăm versiunea aplicației (`v5.0`) la începutul fiecărei zile și, dacă apare o schimbare, re-rulăm toate cazurile cu risc ridicat (Ordinea `1–3`).
3. **Un singur tester pe întreg sprintul (lipsa unei a doua perechi de ochi în execuție):** crește riscul unor pași incompleți sau criterii interpretate subiectiv. **Măsură de atenuare:** aplicăm verificarea încrucișată pe criterii (Partea D) înainte de raportarea finală.

### 7. Criterii de ieșire (Exit criteria)

- [ ] 100% dintre cazurile de test planificate pentru ariile de risc din Ordinea 1, 2 și 3 (Coș, Checkout, Tastatură) sunt rulate și au un rezultat înregistrat (`Pass` sau `Fail`) însoțit de numele fișierului dovadă.
- [ ] 0 defecte de severitate `Critical` rămân deschise la închiderea sprintului.
- [ ] Fiecare defect de severitate `Major` rămas deschis are un număr de identificare, pași de reproducere verificați, un responsabil desemnat și o decizie scrisă (`remediere în sprintul următor` sau `risc acceptat`).
- [ ] Cel puțin 90% din numărul total de cazuri de test planificate în sprint au rezultatul `Pass` în tabelul centralizator.
- [ ] Auditul Lighthouse Accessibility atinge scorul minim `90` în două rulări Desktop pe pagina principală și pagina produsului, iar la lățimea de `375 px` nu există derulare orizontală (`scrollWidth <= innerWidth`).

---

## C · Definition of Ready (DoR) și Definition of Done (DoD)

**Site:** Practice Software Testing (`practicesoftwaretesting.com`)
**Povestea de utilizator (Story):** *„Ca utilizator al magazinului Toolshop, vreau să modific cantitatea produselor și să elimin un produs din coșul de cumpărături atât cu mouse-ul, cât și cu tastatura, astfel încât totalul comenzii să se actualizeze corect.”*

### Definition of Ready (înainte ca povestea să intre în sprint)

- [ ] Criteriile de acceptare sunt scrise în tichet și agreate de echipă, specificând limitele exacte pentru cantitate (`minim = 1`, `maxim = 99`) și formula de recalculare a totalului pe linie și pe coș.
- [ ] Comportamentul interfeței la eliminarea ultimului produs din coș (afișarea stării de coș gol și dezactivarea butonului `Proceed to Checkout`) este documentat explicit.
- [ ] Macheta vizuală a coșului și cerințele de operare din tastatură (ordinea `Tab`, conturul vizibil de focus și activarea butonului de ștergere prin `Enter` / `Space`) sunt atașate poveștii.
- [ ] Datele de test necesare există în mediul demonstrativ: cel puțin două produse active cu prețuri diferite (`Combination Pliers` – `$14.15`, `Bolt Cutters` – `$48.41`) și un cont sintetic de test.
- [ ] Mediul de test (`https://practicesoftwaretesting.com/checkout`) și API-ul aferent răspund funcțional (`HTTP 200`) în Chrome și Firefox.

### Definition of Done (înainte ca povestea să fie declarată finalizată)

- [ ] Codul modificat a fost revizuit într-un Pull Request (cel puțin 1 aprobare de la un coleg) și îmbinat fără conflicte în ramura principală.
- [ ] Fiecare criteriu de acceptare al poveștii are cel puțin un caz de test scris și executat cu status `Pass`, incluzând valorile de frontieră EP + BVA pe cantitate (`0`, `1`, `2`, `99`, `100`).
- [ ] Eliminarea unui produs din coș funcționează complet exclusiv din tastatură (`Tab` până la butonul `X` cu inel de focus vizibil + activare cu `Enter`/`Space`), închizând constatarea `L7-B1` din Laboratorul 7.
- [ ] 0 defecte de severitate `Critical` sau `Major` deschise sunt asociate acestei povești de utilizator.
- [ ] Fluxul `adăugare produs → schimbare cantitate → ștergere produs → verificare total` trece cu `Pass` atât în Google Chrome `131`, cât și în Mozilla Firefox `133`, inclusiv la lățimea mobilă de `375 px` fără derulare orizontală.

---

## D · Verificare încrucișată (Swap & Check) și Întrebări Deschise (Open Questions)

### Verificarea criteriilor de ieșire și a liniilor DoD (audit de verificabilitate Da / Nu)

La revizuirea secțiunilor `1`, `2`, `7` din Plan și a listei `DoD` din perspectiva unui evaluator extern (care bifează doar pe bază de dovezi măsurabile):

| Element verificat | Verificabil din dovezi? | Observație la verificare (și corecția aplicată unde a fost cazul) |
|---|---|---|
| Criteriul de ieșire 1 (`100% cazuri Ordinea 1–3 rulate + dovadă`) | **Da** | Se poate număra direct din tabelul de execuție și lista de capturi. |
| Criteriul de ieșire 2 (`0 defecte Critical deschise`) | **Da** | Verificabil obiectiv în registrul de defecte după câmpul Severitate și Status. |
| Criteriul de ieșire 3 (`Fiecare Major deschis are responsabil și decizie`) | **Da** | Inițial formularea spunea doar „defectele majore sunt analizate” (**Nu** — prea vag); a fost rescrisă cu condiția verificabilă: ID, responsabil și decizie scrisă. |
| Criteriul de ieșire 4 (`Cel puțin 90% cazuri planificate Pass`) | **Da** | Prag numeric clar (`≥ 90%`), calculabil din raportul `Pass / Total planificate`. |
| Criteriul de ieșire 5 (`Lighthouse Accessibility ≥ 90 și fără scroll orizontal la 375 px`) | **Da** | Scorul `≥ 90` și condiția `scrollWidth <= innerWidth` sunt măsurabile direct în DevTools. |
| Liniile DoD 1–5 pentru povestea „Coș de cumpărături” | **Da** | Fiecare rând cere o dovadă concretă (PR aprobat, valori BVA `0/1/2/99/100`, activare cu `Enter`/`Space` pe `X`, `0` defecte `Critical`/`Major`, rulare Chrome + Firefox + `375 px`). |

**Rezumatul feedback-ului de verificare (3 linii):**
- **Ce este clar:** Domeniul `OUT` motivează fiecare excludere, iar tabelul de riscuri pune pe primele locuri exact ariile cu impact financiar/comandă și eșecuri reale din Laboratorul 7 (`L7-B1`, `L7-B3`).
- **Ce a fost vag inițial (și a fost clarificat):** Expresia inițială *„layout mobil acceptabil”* nu putea fi bifată de un coleg fără echivoc, așa că a fost înlocuită cu condiția măsurabilă *„fără derulare orizontală (`scrollWidth <= innerWidth`) la lățimea de `375 px`”*.
- **Întrebarea primită la verificare:** *„Dacă apelul `GET /users/me` returnează `401 Unauthorized` în Consolă pentru un vizitator neautentificat (`L7-B3`), dar coșul calculează corect totalul, acest lucru se raportează ca defect `Major`, `Minor` sau comportament așteptat?”*

### Întrebări deschise (Open questions)

1. **Comportamentul apelului `GET /users/me` (`401`) pentru vizitatori (`L7-B3`):** Este eroarea HTTP `401` din consolă la deschiderea coșului fără autentificare un comportament intenționat al arhitecturii SPA sau un defect ce trebuie suprimat înainte de apel?
2. **Pragul minim Lighthouse Performance pe mobil (`L7-Q1`):** Care este scorul minim oficial cerut pe mobil în modul Incognito (`≥ 80` sau `≥ 85`), având în vedere variația observată între `79` și `82`?
3. **Regula de afișare în filtre pentru produsele `Out of stock` (`L7-Q1`):** La filtrarea după categorie sau interval de preț, produsele fără stoc (precum `Long Nose Pliers`) trebuie păstrate în rezultate cu marcajul `Out of stock` sau ascunse dacă utilizatorul nu bifează o opțiune dedicată?
4. **Limita superioară a cantității pe o singură linie din coș:** Există o limită maximă de business per produs (de exemplu `99` bucăți sau stocul disponibil în baza de date) peste care API-ul trebuie să returneze `400 Bad Request`?

---

## Plan de Testare Sprint Laboratorul 9 — Daybreak Tasks (`http://localhost:5173/`)

Pentru sesiunea practică din **Laboratorul 9** (testare exploratorie bazată pe riscuri și identificarea cauzei-rădăcină în codul React/TypeScript al aplicației **Daybreak Tasks**), ordinea de testare de mai jos păstrează și extinde planificarea pe cele 6 funcționalități și 6 cerințe din `README.md`:

### 1. Domeniu Sprint Lab 9 (IN / OUT)

- **IN:** Cele 6 funcționalități (`Add`, `Delete`, `Edit`, `Mark Done / Mark Undone`, `Filter by category`, `Sort by importance`), cele 6 cerințe din `README.md` (câmpuri obligatorii vs opționale, valori implicite `completed: false`, `Medium`, `Work`, titlu cu majusculă), persistența în `localStorage` la reîncărcarea paginii și trasarea defectelor în fișierele `src/App.tsx`, `src/components/TaskForm.tsx` și `src/components/TaskList.tsx`.
- **OUT:** Testarea de performanță sub încărcare multi-utilizator și securitatea API/backend — excluse deoarece `Daybreak Tasks` este o aplicație exclusiv front-end rulată local fără server de backend (`README.md`).

### 2. Risc și ordine de testare — Daybreak Tasks

| Funcționalitate | Probabilitate (H/M/L) | Impact (H/M/L) | Ordine | Motiv |
|---|---|---|---|---|
| **Delete** (ștergerea unei sarcini) | H | H | **1** | Ștergerea identificată greșit (după titlu în loc de `id` unic) poate șterge simultan mai multe sarcini ale utilizatorului — pierdere ireversibilă de date. |
| **Edit** (modificare câmpuri, `Save Changes` și `Cancel`) | H | H | **2** | Gestionarea stării locale în formularul de editare poate suprascrie descrierea, importanța, categoria sau starea `completed` chiar și la anulare (`Cancel`). |
| **Add & Validare câmpuri** (`Title`, `Importance`, majusculă, valori implicite) | H | M | **3** | Lipsa validării reale la submit permite crearea de sarcini fără titlu (încălcând Cerința 1 și Cerința 6 din `README.md`). |
| **Sort by importance** (`Low to High` / `High to Low`) | M | M | **4** | Sortarea alfabetică a textului (`High`, `Low`, `Medium`) în locul unei ordini numerice afișează prioritățile greșit. |
| **Mark Done / Undone & Persistență `localStorage`** | M | M | **5** | Nesincronizarea `localStorage` la ștergere, editare sau bifare face ca modificările să se piardă după `Refresh` (`F5`). |
| **Filter by category** (`All`, `Work`, `Social`, `Home`, `Hobby`) | L | M | **6** | Filtrare simplă după egalitate de etichetă (`task.label === filter`), dar trebuie verificată în combinație cu sortarea și editarea categoriei. |

### 3. Criterii de ieșire pentru Sprintul Lab 9 (Daybreak Tasks)

- [ ] Toate cele 6 funcționalități și cele 6 cerințe din `README.md` sunt verificate pe aplicația pornită local la `http://localhost:5173/`, în ordinea de risc `1 → 6`.
- [ ] Cel puțin 4 defecte reale (incluzând obligatoriu defecte pe `Delete`, `Edit`, validare și sortare/persistență) sunt documentate complet cu toate cele 9 câmpuri în `docs/alexandru-cucobco/bug-reports.md`.
- [ ] Fiecare raport din `bug-reports.md` conține linia `Root cause (from code):` care indică exact fișierul montat din `src/`, funcția/handler-ul și expresia din cod care produce defectul.
