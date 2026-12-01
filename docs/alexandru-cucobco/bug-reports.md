# Rapoarte de Bug — Daybreak Tasks

**Autor:** Alexandru Cucobco (`alexandru-cucobco`) · **Aplicație:** Daybreak Tasks (`http://localhost:5173/`, pornită cu `npm run dev`) · **Curs:** Testarea Software — ASEM (Laboratorul 9)

> **Notă arhitecturală (`src/main.tsx`):** Punctul de intrare `src/main.tsx` (liniile 3 și 8) montează componenta `<App />` din `src/App.tsx` (care redă `TaskForm` și `TaskList`). Fișierul `src/components/TaskManager.tsx` nu este importat nicăieri în aplicație (cod neutilizat / *dead code*), astfel încât toate cauzele-rădăcină de mai jos urmăresc fluxul real de execuție montat în browser (`TaskList.tsx` / `TaskForm.tsx` → `App.tsx`).

---

## BUG-01 · Delete · Ștergerea unei sarcini elimină toate sarcinile care au același titlu

**Mediu:** Daybreak Tasks (`http://localhost:5173/`, Vite `5.4.0`, React `18.3.1`), macOS, Google Chrome `131` / Mozilla Firefox `133`
**Descriere:** Atunci când în listă există două sau mai multe sarcini cu același titlu (chiar dacă au descrieri, niveluri de importanță sau categorii diferite), apăsarea butonului `Delete` pe una dintre ele le șterge simultan pe toate cele cu titlu identic.
**Pași de reproducere:**
1. Deschide aplicația la `http://localhost:5173/`.
2. Creează prima sarcină cu titlul `Trimite raportul`, descrierea `Către contabilitate`, Importance `High`, Category `Work`.
3. Creează a doua sarcină cu același titlu `Trimite raportul`, descrierea `Către managerul de proiect`, Importance `Low`, Category `Social`.
4. Apasă butonul `Delete` doar pe primul card din listă.

**Așteptat:** Doar prima sarcină (cea pe al cărei buton `Delete` s-a apăsat) este eliminată; a doua sarcină rămâne afișată în listă.
**Obținut:** Ambele sarcini cu titlul `Trimite raportul` dispar instantaneu de pe ecran.
**Atașament:** `delete-duplicate.png`
**Severitate:** Mare (`High`) — provoacă pierderea directă și silențioasă a datelor utilizatorului ori de câte ori două sarcini au același nume (sau devin identice după capitalizarea primei litere, ex. `test` și `Test`).
**Prioritate:** `P1` — `Delete a task` este una dintre cele 6 funcționalități principale din `README.md` și distruge înregistrări nevizate.
**Root cause (from code):** În `src/components/TaskList.tsx`, proprietatea `onDeleteTask: (title: string) => void` (linia 7) și handler-ul `onClick={() => onDeleteTask(task.title)}` de pe butonul `Delete` (linia 113) transmit `task.title` în loc de identificatorul unic `task.id`. În componenta părinte montată `src/App.tsx`, funcția `handleDeleteTasks = (title: string)` (liniile 39–41) execută `setTasks(tasks.filter(task => task.title !== title))`, eliminând toate obiectele cu titlul respectiv în loc să filtreze după `task.id !== id`. *(Observație: aceeași greșeală apare și în componenta neutilizată `src/components/TaskManager.tsx`, funcția `deleteTask(title)` la liniile 20–22).*

---

## BUG-02 · Edit · Editarea doar a titlului șterge descrierea și suprascrie Importance cu `Low` și Category cu `Hobby`

**Mediu:** Daybreak Tasks (`http://localhost:5173/`), macOS, Google Chrome `131` / Mozilla Firefox `133`
**Descriere:** La deschiderea formularului `Edit` pe o sarcină existentă și salvarea unei modificări doar asupra titlului (fără a atinge celelalte câmpuri), descrierea este ștearsă complet, iar `Importance` și `Category` sunt modificate silențios în `Low` și `Hobby`, deși listele derulante afișau în continuare valorile vechi în timpul editării.
**Pași de reproducere:**
1. Creează o sarcină cu titlul `Plătește factura`, descrierea ` Până vineri la ora 16:00`, Importance `High` și Category `Home`.
2. Apasă butonul `Edit` pe cardul sarcinii create (observă că câmpul `Description` apare deja gol, în timp ce dropdown-urile afișează vizual `High` și `Home`).
3. Modifică doar titlul în `Plătește factura de curent`, fără a atinge descrierea sau listele derulante.
4. Apasă butonul `Save Changes`.

**Așteptat:** Titlul devine `Plătește factura de curent`, iar câmpurile nemodificate își păstrează valorile inițiale: descrierea `Până vineri la ora 16:00`, `Importance: High` și `Category: Home`. De asemenea, în modul `Edit`, listele derulante trebuie să reflecte vizual orice opțiune nou selectată de utilizator.
**Obținut:** Descrierea dispare (`""`), `Importance` devine `Low`, iar `Category` devine `Hobby` (iar dacă sarcina era filtrată pe categoria `Home`, dispare chiar și din filtrul activ). În plus, în timpul editării, schimbarea unei opțiuni în `<select>` nu actualizează textul afișat în dropdown până după salvare.
**Atașament:** `edit-wipes-fields.png`
**Severitate:** Mare (`High`) — orice operație de editare corupe și șterge silențios datele existente ale sarcinii.
**Prioritate:** `P1` — `Edit a task` (Funcționalitatea 3 din `README.md`) este inutilizabilă fără pierdere de date.
**Root cause (from code):** În `src/components/TaskList.tsx`, funcția `handleEdit = (task: Task)` (liniile 20–26) inițializează stările de editare cu valori fixe hardcodate în loc de valorile sarcinii: `setEditDescription('')` (linia 23), `setEditImportance('Low')` (linia 24) și `setEditLabel('Hobby')` (linia 25), în loc de `task.description`, `task.importance` și `task.label`. În plus, elementele `<select>` din formularul de editare leagă atributul `value` de obiectul original nemodificat — `value={task.importance}` (linia 63) și `value={task.label}` (linia 72) — în loc de `value={editImportance}` și `value={editLabel}`, mascând în UI valorile `'Low'` / `'Hobby'` pe care `handleSaveEdit()` (liniile 28–38) le salvează apoi prin `onEditTask(...)`.

---

## BUG-03 · Edit · Apăsarea butonului `Cancel` marchează sarcina nefinalizată ca fiind finalizată (`Mark Undone`)

**Mediu:** Daybreak Tasks (`http://localhost:5173/`), macOS, Google Chrome `131` / Mozilla Firefox `133`
**Descriere:** Când utilizatorul deschide modul `Edit` pentru o sarcină nefinalizată (`completed: false`) și apasă `Cancel` pentru a renunța la editare, starea sarcinii se schimbă eronat în finalizată (`completed: true`).
**Pași de reproducere:**
1. Creează o sarcină nouă cu titlul `Pregătește prezentarea` (implicit nefinalizată — butonul afișează `Mark Done`).
2. Apasă butonul `Edit` pe cardul sarcinii.
3. Apasă butonul `Cancel` fără a salva nimic.

**Așteptat:** Formularul de editare se închide și sarcina rămâne exact în starea anterioară, nefinalizată (`completed: false`, buton `Mark Done`, fundal `bg-slate-100`).
**Obținut:** Formularul se închide, dar sarcina este marcată ca finalizată (cardul își schimbă fundalul în `bg-slate-200`, iar butonul devine mov cu textul `Mark Undone`).
**Atașament:** `cancel-bug.png`
**Severitate:** Medie (`Medium`) — o acțiune de anulare modifică neașteptat starea de business a sarcinii, deși utilizatorul o poate corecta manual apăsând `Mark Undone`.
**Prioritate:** `P2` — afectează direct fluxul uzual `Edit → Cancel` și încalcă separarea dintre Funcționalitatea 3 (`Edit`) și Funcționalitatea 4 (`Mark complete / incomplete`).
**Root cause (from code):** În `src/components/TaskList.tsx`, handler-ul inline `onClick` al butonului `Cancel` (liniile 88–93) conține condiția greșită `if (!task.completed) { onToggleComplete(task.id) }` imediat după `setIsEditing(null)`, apelând `handleToggleComplete(id)` din `src/App.tsx` (liniile 33–37) și inversând `task.completed` în `true`. Handler-ul pentru `Cancel` trebuie să apeleze exclusiv `setIsEditing(null)`. *(Secundar, butonul `Cancel` are la linia 94 clasa CSS `cursor-text`, iar butonul `Edit` are la linia 120 clasa `cursor-wait` în loc de `cursor-pointer`).*

---

## BUG-04 · Edit · Salvarea editării (`Save Changes`) resetează o sarcină finalizată la nefinalizată și permite titlu gol sau cu literă mică

**Mediu:** Daybreak Tasks (`http://localhost:5173/`), macOS, Google Chrome `131` / Mozilla Firefox `133`
**Descriere:** Dacă o sarcină este deja marcată ca finalizată (`Mark Undone`), editarea ei și apăsarea pe `Save Changes` îi resetează starea la nefinalizată (`completed: false`). Totodată, `Save Changes` permite salvarea unui titlu complet gol `""` sau început cu literă mică, ocolind Cerințele 1 și 6 din `README.md`.
**Pași de reproducere:**
1. Creează o sarcină `Rezolvă tema` și apasă `Mark Done` (butonul devine `Mark Undone`).
2. Apasă `Edit`, schimbă titlul în `rezolvă tema azi` (cu literă mică — sau șterge complet titlul) și apasă `Save Changes`.

**Așteptat:** Sarcina își păstrează starea finalizată (`completed: true` / `Mark Undone`), titlul necompletat este respins la validare (Cerința 1: *Title and Importance are required*), iar prima literă a unui titlu valid începe cu majusculă (Cerința 6: *Title should start with a capital letter*).
**Obținut:** Sarcina revine la starea nefinalizată (`Mark Done`), iar titlul este salvat cu literă mică (`rezolvă tema azi`) sau chiar complet gol (`""`).
**Atașament:** `edit-resets-completed-and-validation.png`
**Severitate:** Medie (`Medium`) — alterează starea `completed` a sarcinii și permite introducerea de date invalide prin formularul de editare.
**Prioritate:** `P2` — încalcă Cerințele 1 și 6 din `README.md` și pierde starea de finalizare la editare.
**Root cause (from code):** În `src/components/TaskList.tsx`, funcția `handleSaveEdit = (id: string)` (liniile 28–38) trimite către `onEditTask` un obiect cu `completed: false` hardcodat la linia 35 (în loc să păstreze `completed: task.completed`) și transmite direct `title: editTitle` la linia 31 fără nicio verificare `editTitle.trim()` și fără capitalizarea primei litere.

---

## BUG-05 · Add & Validare · Formularul permite crearea unei sarcini cu titlu gol sau format doar din spații

**Mediu:** Daybreak Tasks (`http://localhost:5173/`), macOS, Google Chrome `131` / Mozilla Firefox `133`
**Descriere:** Deși Cerința 1 din `README.md` prevede explicit că `Title and Importance are required`, apăsarea butonului `Create Task` cu câmpul titlu gol (sau conținând doar spații) creează o sarcină goală în listă. În plus, un titlu precedat de spațiu (ex. `"  ședință"`) nu este capitalizat, încălcând Cerința 6.
**Pași de reproducere:**
1. Deschide `http://localhost:5173/` și lasă câmpul `"What do you need to do?"` complet gol.
2. Observă că la trecerea mouse-ului peste butonul `Create Task` cursorul apare interzis (`not-allowed`), apoi dă click pe `Create Task`.
3. Creează încă o sarcină introducând în titlu `"  ședință"` (cu două spații înaintea primei litere) și apasă `Create Task`.

**Așteptat:** Trimiterea formularului cu titlu gol sau format doar din spații este blocată (buton dezactivat real sau mesaj de validare), iar spațiile de la capete sunt eliminate înainte de capitalizare astfel încât titlul să devină `"Ședință"`.
**Obținut:** La pasul 2 se creează un card de sarcină fără titlu (`""`), iar la pasul 3 titlul este salvat cu literă mică (`"  ședință"`).
**Atașament:** `empty-title-task.png`
**Severitate:** Medie (`Medium`) — permite poluarea listei și a `localStorage` cu sarcini fără titlu, încălcând direct Cerințele 1 și 6 din specificație.
**Prioritate:** `P2` — validarea formularului principal de creare este prima barieră de integritate a datelor.
**Root cause (from code):** În `src/components/TaskForm.tsx`, butonul de submit (liniile 81–87) adaugă doar clasa vizuală CSS `${!title && 'cursor-not-allowed'}` (linia 84) fără atributul HTML `disabled={!title.trim()}`, câmpul `<input>` (liniile 41–47) nu are atributul `required`, iar `handleSubmit` (liniile 19–36) nu verifică `if (!title.trim()) return;` înainte de apelul `onAddTask(newTask)` (linia 31). De asemenea, funcția `capitalize = (s: string)` (liniile 15–17) aplică `s.charAt(0).toUpperCase() + s.slice(1)` fără `.trim()`, deci dacă `s.charAt(0)` este spațiu, prima literă reală rămâne mică.

---

## BUG-06 · Sort · Sortarea după importanță (`Low to High` / `High to Low`) ordonează alfabetic (`High → Low → Medium`), nu după prioritate

**Mediu:** Daybreak Tasks (`http://localhost:5173/`), macOS, Google Chrome `131` / Mozilla Firefox `133`
**Descriere:** Selectorul de sortare după importanță ordonează sarcinile lexicografic după prima literă a cuvântului în engleză (`"High"`, `"Low"`, `"Medium"`), astfel încât pe opțiunea `"Priority: Low to High"` apar primele sarcinile `High`, urmate de `Low` și la urmă `Medium`.
**Pași de reproducere:**
1. Creează trei sarcini: `Sarcina 1` cu Importance `Low`, `Sarcina 2` cu Importance `Medium` și `Sarcina 3` cu Importance `High`.
2. Verifică ordinea afișată cu opțiunea implicită `"Priority: Low to High"` selectată.
3. Schimbă selectorul pe `"Priority: High to Low"` și verifică noua ordine.

**Așteptat:** Pentru `"Priority: Low to High"` ordinea este `Low → Medium → High`; pentru `"Priority: High to Low"` ordinea este `High → Medium → Low`.
**Obținut:** Pentru `"Priority: Low to High"` ordinea afișată este `High → Low → Medium` (`H < L < M` alfabetic); pentru `"Priority: High to Low"` ordinea afișată este `Medium → Low → High`. Nivelul `Medium` nu apare niciodată la mijloc.
**Atașament:** `sort-importance-alphabetical.png`
**Severitate:** Medie (`Medium`) — Funcționalitatea 6 (`Sort tasks by importance`) produce o ordine greșită în ambele direcții de sortare, inducând utilizatorul în eroare asupra priorităților.
**Prioritate:** `P2` — funcționalitate principală din `README.md` complet defectă logic.
**Root cause (from code):** În `src/App.tsx` (liniile 51–57), `sortedTasks` compară șirurile de caractere cu `localeCompare`: pentru `sortOrder === 'asc'` returnează `a.importance.localeCompare(b.importance)` (linia 53), iar pentru `'desc'` returnează `b.importance.localeCompare(a.importance)` (linia 55). Deoarece alfabetic `"High" < "Low" < "Medium"`, compararea de text nu respectă ierarhia de importanță și trebuie înlocuită cu o mapare numerică (`const weight = { Low: 1, Medium: 2, High: 3 }`).

---

## BUG-07 · Persistență (`localStorage`) · Ștergerea, editarea și marcarea `Done / Undone` se pierd după reîncărcarea paginii (`Refresh`)

**Mediu:** Daybreak Tasks (`http://localhost:5173/`), macOS, Google Chrome `131` / Mozilla Firefox `133`
**Descriere:** Sarcinile nou adăugate sunt salvate în `localStorage` și supraviețuiesc la `Refresh` (`F5`), însă orice ștergere (`Delete`), editare (`Save Changes`) sau schimbare de stare (`Mark Done` / `Mark Undone`) se aplică doar în memoria React și este anulată la reîncărcarea paginii.
**Pași de reproducere:**
1. Creează două sarcini (`Sarcina A` și `Sarcina B`) și reîncarcă pagina (`F5`) — ambele rămân afișate.
2. Marchează `Sarcina A` ca finalizată (`Mark Done`) și șterge `Sarcina B` (`Delete`).
3. Reîncarcă pagina în browser (`F5` / `Cmd+R`).

**Așteptat:** După reîncărcare, `Sarcina B` rămâne ștearsă, iar `Sarcina A` rămâne marcată ca finalizată (`Mark Undone`).
**Obținut:** După reîncărcare, `Sarcina B` reapare în listă, iar `Sarcina A` revine la starea nefinalizată (`Mark Done`).
**Atașament:** `localstorage-refresh-revert.png`
**Severitate:** Mare (`High`) — utilizatorul își pierde toate actualizările și ștergerile la simpla reîncărcare sau redeschidere a filei de browser.
**Prioritate:** `P2` — inconsistență majoră de persistență între operația `Add` și celelalte trei operații de mutație (`Delete`, `Edit`, `Toggle Complete`).
**Root cause (from code):** În `src/App.tsx`, `localStorage.setItem('tasks', ...)` este apelat exclusiv în `handleAddTask` (linia 30). Funcțiile `handleToggleComplete` (liniile 33–37), `handleDeleteTasks` (liniile 39–41) și `handleEditTask` (liniile 43–47) actualizează doar starea React prin `setTasks(...)` fără a sincroniza cheia `'tasks'` în `localStorage` (și nu există un `useEffect` care să persiste automat `tasks` la fiecare modificare).
