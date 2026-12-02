# Bug-uri găsite – Daybreak Tasks

Testat pe http://localhost:5173/ (testare exploratorie + citirea codului sursă).

## BAG1 – Se poate crea un task fără titlu
- **Pași:** 1. Lasă câmpul „What do you need to do?” gol. 2. Apasă „Create Task”.
- **Rezultat actual:** Apare un card fără titlu.
- **Rezultat așteptat:** Task-ul nu se creează; apare un mesaj că titlul este obligatoriu (cerința 1).
- **Severitate:** High
- **Cauză:** `TaskForm.tsx` – `handleSubmit` nu validează titlul; clasa `cursor-not-allowed` schimbă doar cursorul.

## BAG2 – Titlul cu spațiu la început nu primește majusculă; titlul doar din spații e acceptat
- **Pași:** 1. Scrie „ abc” (cu spațiu în față). 2. Apasă „Create Task”.
- **Rezultat actual:** Task-ul apare ca „abc” (literă mică). Un titlu format doar din spații creează un card gol.
- **Rezultat așteptat:** Titlul este curățat de spații și începe cu majusculă – „Abc” (cerința 6).
- **Severitate:** Medium
- **Cauză:** `TaskForm.tsx` – `capitalize` nu face `trim()`.

## BAG3 – Delete șterge toate task-urile cu același titlu
- **Pași:** 1. Creează două task-uri cu titlul „Test” (unul Low, unul High). 2. Apasă „Delete” pe unul dintre ele.
- **Rezultat actual:** Dispar ambele task-uri.
- **Rezultat așteptat:** Se șterge doar task-ul pe care s-a apăsat.
- **Severitate:** High
- **Cauză:** `App.tsx` – `handleDeleteTasks` filtrează după `title`, nu după `id`.

## BAG4 – Ștergerea, editarea și Mark Done nu se păstrează după refresh
- **Pași:** 1. Creează un task. 2. Șterge-l / editează-l / marchează-l Done. 3. Dă refresh paginii.
- **Rezultat actual:** Task-ul șters reapare; editările și starea Done se pierd.
- **Rezultat așteptat:** Toate modificările se păstrează după refresh.
- **Severitate:** High
- **Cauză:** `App.tsx` – `localStorage` este actualizat doar în `handleAddTask`.

## BAG5 – Sortarea după prioritate este greșită
- **Pași:** 1. Creează task-uri cu importanță Low, Medium, High. 2. Alege „Priority: Low to High”, apoi „Priority: High to Low”.
- **Rezultat actual:** „Low to High” afișează High, Low, Medium; „High to Low” afișează Medium, Low, High.
- **Rezultat așteptat:** Low, Medium, High, respectiv High, Medium, Low.
- **Severitate:** Medium
- **Cauză:** `App.tsx` – sortare alfabetică cu `localeCompare` în loc de ordinea priorității.

## BAG6 – Edit nu precompletează descrierea (și resetează importanța/categoria)
- **Pași:** 1. Creează un task cu nota „nota mea”, categoria Social. 2. Apasă „Edit”.
- **Rezultat actual:** Câmpul Description este gol.
- **Rezultat așteptat:** Formularul de editare conține datele actuale ale task-ului.
- **Severitate:** Medium
- **Cauză:** `TaskList.tsx` – `handleEdit` setează `''`, `'Low'`, `'Hobby'` în loc de valorile task-ului.

## BAG7 – După Save, importanța devine Low și categoria Hobby
- **Pași:** 1. Apasă „Edit” pe un task Medium / Social. 2. Schimbă doar titlul. 3. Apasă „Save Changes”.
- **Rezultat actual:** Task-ul devine Importance: Low, Category: Hobby, iar nota se pierde.
- **Rezultat așteptat:** Câmpurile neschimbate rămân la fel.
- **Severitate:** High
- **Cauză:** Aceeași ca la BAG6.

## BAG8 – Dropdown-urile din Edit nu se schimbă vizual
- **Pași:** 1. Apasă „Edit”. 2. Alege „High” din dropdown-ul de importanță.
- **Rezultat actual:** Dropdown-ul rămâne la valoarea veche (Medium), dar la Save se salvează High.
- **Rezultat așteptat:** Dropdown-ul afișează valoarea aleasă.
- **Severitate:** Medium
- **Cauză:** `TaskList.tsx` – `value={task.importance}` / `value={task.label}` în loc de `editImportance` / `editLabel`.

## BAG9 – Save pe un task finalizat îl face nefinalizat
- **Pași:** 1. Apasă „Mark Done” pe un task. 2. Apasă „Edit”, apoi „Save Changes”.
- **Rezultat actual:** Task-ul revine la „Mark Done” (nefinalizat).
- **Rezultat așteptat:** Task-ul rămâne finalizat.
- **Severitate:** Medium
- **Cauză:** `TaskList.tsx` – `handleSaveEdit` pune `completed: false` fix.

## BAG10 – Cancel în Edit marchează task-ul ca finalizat
- **Pași:** 1. Apasă „Edit” pe un task nefinalizat. 2. Apasă „Cancel”.
- **Rezultat actual:** Task-ul devine finalizat („Mark Undone”).
- **Rezultat așteptat:** Cancel închide editarea fără nicio modificare.
- **Severitate:** High
- **Cauză:** `TaskList.tsx` – butonul Cancel apelează `onToggleComplete`.

## BAG11 – În Edit se poate salva titlu gol sau cu literă mică
- **Pași:** 1. Apasă „Edit”. 2. Schimbă titlul în „xyz” (sau șterge-l). 3. Apasă „Save Changes”.
- **Rezultat actual:** Se salvează „xyz” (literă mică) sau un titlu gol.
- **Rezultat așteptat:** Aceleași reguli ca la creare – titlu obligatoriu, cu majusculă (cerințele 1 și 6).
- **Severitate:** Medium
- **Cauză:** `TaskList.tsx` – `handleSaveEdit` nu validează și nu capitalizează titlul.

## BAG12 – Cursor greșit pe butonul Edit
- **Pași:** Treci cu mouse-ul peste butonul „Edit”.
- **Rezultat actual:** Apare cursorul de așteptare (`wait`).
- **Rezultat așteptat:** Cursor de tip pointer (mânuță).
- **Severitate:** Low
- **Cauză:** `TaskList.tsx` – clasa `cursor-wait`.

## BAG13 – Cursor greșit pe butonul Cancel
- **Pași:** Apasă „Edit”, apoi treci cu mouse-ul peste „Cancel”.
- **Rezultat actual:** Apare cursorul de text (`text`).
- **Rezultat așteptat:** Cursor de tip pointer.
- **Severitate:** Low
- **Cauză:** `TaskList.tsx` – clasa `cursor-text`.

## BAG14 – Task-urile finalizate aproape nu se deosebesc vizual
- **Pași:** Marchează un task Done și compară-l cu unul nefinalizat.
- **Rezultat actual:** Diferența este doar o nuanță de gri (`bg-slate-200` vs `bg-slate-100`).
- **Rezultat așteptat:** Task-ul finalizat este clar marcat (ex.: titlu tăiat, bifă, culoare diferită).
- **Severitate:** Low (UX)
