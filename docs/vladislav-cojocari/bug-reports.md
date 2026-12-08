# Rapoarte de bug — Daybreak Tasks

**Autor:** Cojocari Vladislav, TI-241 · **Mediu:** Daybreak Tasks rulat local (`npm run dev`, <http://localhost:5173/>), Microsoft Edge, Windows 11 · **Data:** 08.12.2026

Am folosit aplicația în ordinea riscului: Edit și Delete (pot distruge datele utilizatorului), apoi Mark Done, sortarea și păstrarea datelor după reîncărcare. Cerințele verificate sunt cele din `README.md`.

## BUG-01 · Edit · Salvarea fără modificări schimbă importanța, categoria și șterge descrierea

**Descriere:** dacă deschid Edit și salvez fără să ating listele, task-ul primește Importance „Low”, Category „Hobby”, iar descrierea dispare.

**Pași de reproducere:**
1. Creează task-ul „Pay the rent” cu nota „Before the 5th”, Importance **High**, Category **Home**.
2. Apasă **Edit** la acest task.
3. Fără să schimbi nimic, apasă **Save Changes**.

**Așteptat:** task-ul rămâne „High”, „Home”, cu nota „Before the 5th”. **Obținut:** „Importance: Low”, „Category: Hobby”, nota a dispărut.

**Atașament:** [înainte](bug01-before-edit.png) · [formularul Edit](bug01-edit-form.png) · [după salvare](bug01-after-save.png)

![înainte de Edit](bug01-before-edit.png)
![după Save Changes](bug01-after-save.png)

**Severitate:** Majoră — orice editare strică datele task-ului fără ca utilizatorul să observe.
**Prioritate:** P1 — Edit este folosit des și pierde date.

**Root cause (from code):** `src/components/TaskList.tsx`, funcția `handleEdit()` (liniile 23–25) nu preia valorile task-ului, ci setează valori fixe: `setEditDescription('')`, `setEditImportance('Low')`, `setEditLabel('Hobby')`. Formularul de editare pornește deci cu alte valori decât task-ul, iar `handleSaveEdit()` le salvează. În plus, `handleSaveEdit()` trimite `completed: false` (linia 35), așa că și un task finalizat devine nefinalizat la salvare. Corect ar fi `setEditDescription(task.description)`, `setEditImportance(task.importance)`, `setEditLabel(task.label)` și `completed: task.completed`.

## BUG-02 · Edit · Butonul Cancel marchează task-ul ca finalizat

**Descriere:** dacă renunț la editare cu **Cancel**, un task nefinalizat devine finalizat (butonul arată „Mark Undone”).

**Pași de reproducere:**
1. Creează task-ul „Read chapter 3” (nefinalizat, butonul arată „Mark Done”).
2. Apasă **Edit**.
3. Apasă **Cancel**.

**Așteptat:** task-ul rămâne exact ca înainte, nefinalizat („Mark Done”). **Obținut:** task-ul devine gri și butonul arată „Mark Undone”, adică task-ul a fost marcat ca finalizat.

**Atașament:** [înainte](bug02-before-cancel.png) · [după Cancel](bug02-after-cancel.png)

![după Cancel](bug02-after-cancel.png)

**Severitate:** Majoră — anularea unei acțiuni schimbă starea task-ului, contrar cerinței 3 („Completeness is false by default”).
**Prioritate:** P2 — utilizatorul poate reveni cu „Mark Undone”, dar nu se așteaptă ca un Cancel să schimbe ceva.

**Root cause (from code):** `src/components/TaskList.tsx`, `onClick` al butonului **Cancel** (liniile 88–93): pe lângă `setIsEditing(null)`, apelează `onToggleComplete(task.id)` când `!task.completed`. Cancel inversează deci starea de finalizare a oricărui task nefinalizat. Cancel ar trebui doar să închidă formularul: `setIsEditing(null)`.

## BUG-03 · Delete · Ștergerea unui task șterge toate task-urile cu același titlu

**Descriere:** cu două task-uri numite la fel, Delete pe unul dintre ele le șterge pe amândouă.

**Pași de reproducere:**
1. Creează „Call mom” (High, Home).
2. Creează din nou „Call mom” (Low, Social).
3. Apasă **Delete** pe primul card.

**Așteptat:** rămâne un singur task „Call mom” (Low, Social). **Obținut:** nu mai rămâne niciun task.

**Atașament:** [înainte](bug03-before-delete.png) · [după Delete](bug03-after-delete.png)

![înainte de Delete](bug03-before-delete.png)
![după Delete](bug03-after-delete.png)

**Severitate:** Majoră — se pierd task-uri pe care utilizatorul nu a vrut să le șteargă.
**Prioritate:** P2 — apare doar la titluri identice, dar pierderea e definitivă.

**Root cause (from code):** `src/components/TaskList.tsx`, linia 113: butonul Delete apelează `onDeleteTask(task.title)` — transmite **titlul**, nu id-ul. `src/App.tsx`, `handleDeleteTasks()` (liniile 39–40) păstrează doar task-urile cu `task.title !== title`, deci le elimină pe toate cu același titlu. Fiecare task are deja un `id` unic; Delete ar trebui să transmită `task.id` și să filtreze după `task.id`.

## BUG-04 · Sortare · „Priority: Low to High” ordonează alfabetic: High, Low, Medium

**Descriere:** cu opțiunea „Priority: Low to High”, task-urile apar în ordinea High, Low, Medium, nu Low, Medium, High.

**Pași de reproducere:**
1. Creează „Medium task” (Medium), „Low task” (Low), „High task” (High).
2. În lista de sortare alege **Priority: Low to High**.

**Așteptat:** Low task, Medium task, High task. **Obținut:** High task, Low task, Medium task.

**Atașament:** [sortare Low to High](bug04-sort-low-to-high.png)

![sortare Low to High](bug04-sort-low-to-high.png)

**Severitate:** Medie — funcționalitatea 6 („Sort tasks by importance”) nu funcționează în niciuna dintre direcții.
**Prioritate:** P3 — nu se pierd date, dar sortarea induce în eroare.

**Root cause (from code):** `src/App.tsx`, `sortedTasks` (liniile 51–55) compară importanța ca text: `a.importance.localeCompare(b.importance)`. Alfabetic, „High” < „Low” < „Medium”. Sortarea ar trebui să folosească o ordine numerică, de exemplu `{ Low: 1, Medium: 2, High: 3 }`.

## BUG-05 · Persistență · Un task șters reapare după reîncărcarea paginii

**Descriere:** ștergerea (la fel ca editarea și Mark Done) nu se păstrează: după reîncărcare, task-ul șters reapare.

**Pași de reproducere:**
1. Creează „Buy milk” și „Walk the dog”.
2. Apasă **Delete** pe „Buy milk” — rămâne doar „Walk the dog”.
3. Reîncarcă pagina (F5).

**Așteptat:** rămâne doar „Walk the dog”. **Obținut:** „Buy milk” apare din nou.

**Atașament:** [după Delete](bug05-after-delete.png) · [după reîncărcare](bug05-after-reload.png)

![după reîncărcare](bug05-after-reload.png)

**Severitate:** Majoră — utilizatorul crede că a șters, editat sau finalizat un task, dar la următoarea deschidere modificările lipsesc.
**Prioritate:** P2.

**Root cause (from code):** `src/App.tsx`: doar `handleAddTask()` salvează în `localStorage` (linia 30). `handleToggleComplete()` (linia 33), `handleDeleteTasks()` (linia 39) și `handleEditTask()` (linia 43) schimbă doar starea din memorie (`setTasks`), fără `localStorage.setItem`. La reîncărcare, aplicația citește lista veche din `localStorage`.
