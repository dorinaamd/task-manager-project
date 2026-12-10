# Rapoarte de bug — Daybreak Tasks

**Grupa:** Infa-241

> **Limită de verificare:** serverul local a răspuns HTTP 200, însă fluxurile UI nu au fost executate deoarece metoda aleasă pentru această rulare a fost HTTP-only. Rezultatele din câmpul „Obținut” de mai jos sunt deduse din cod și nu sunt reproduceri confirmate în browser. Imaginile de atașament nu au fost capturate.

## BUG-01 · Delete · Ștergerea unui titlu duplicat elimină toate sarcinile cu acel titlu

**Descriere:** Când există două sarcini cu același titlu, acțiunea Delete pare să vizeze o singură sarcină, dar logica de ștergere filtrează după titlu și le elimină pe amândouă.

**Pași de reproducere:**
1. Creează două sarcini cu titlul `review report`, dar descrieri diferite.
2. Apasă Delete pe una dintre ele.

**Așteptat:** Este ștearsă numai sarcina selectată; cealaltă rămâne în listă.
**Obținut (dedus din cod, nereprodus în UI):** `TaskList` transmite titlul, iar `handleDeleteTasks` elimină fiecare element cu acel titlu; ambele sarcini ar dispărea.
**Atașament:** `bug-01-duplicate-title-delete.png` (necapturat)
**Severitate:** Mare — poate elimina sarcini distincte și datele lor.
**Prioritate:** P1 — afectează integritatea datelor.
**Root cause (from code):** `src/components/TaskList.tsx:113` transmite `task.title` în loc de identificatorul unic; `src/App.tsx:39-40`, `handleDeleteTasks`, filtrează după titlu și elimină toate potrivirile.

## BUG-02 · Edit · Salvarea editării resetează câmpurile nemodificate

**Descriere:** Salvarea unei editări fără schimbarea dropdown-urilor poate înlocui descrierea, importanța, categoria și starea sarcinii.

**Pași de reproducere:**
1. Creează o sarcină cu titlu `review report`, descriere `Read draft`, importanță High și categorie Work.
2. Apasă Edit, schimbă numai titlul și apasă Save Changes.

**Așteptat:** Se schimbă numai titlul; descrierea, importanța, categoria și starea se păstrează.
**Obținut (dedus din cod, nereprodus în UI):** Descrierea devine goală, importanța Low, categoria Hobby, iar starea devine activă.
**Atașament:** `bug-02-edit-resets-fields.png` (necapturat)
**Severitate:** Mare — editarea poate pierde datele sarcinii.
**Prioritate:** P1 — risc de pierdere a informațiilor la fiecare salvare.
**Root cause (from code):** `src/components/TaskList.tsx:20-25`, `handleEdit`, setează descrierea goală, importanța Low și categoria Hobby în loc să copieze valorile sarcinii; `src/components/TaskList.tsx:28-35`, `handleSaveEdit`, salvează aceste valori implicite și setează `completed: false`.

## BUG-03 · Cancel · Anularea editării marchează sarcina activă ca finalizată

**Descriere:** Apăsarea Cancel într-o editare nefinalizată schimbă starea sarcinii, deși utilizatorul nu a cerut această acțiune.

**Pași de reproducere:**
1. Creează o sarcină activă.
2. Apasă Edit, apoi Cancel fără să salvezi.
3. Verifică starea și eticheta butonului sarcinii.

**Așteptat:** Editarea se închide, iar sarcina rămâne activă.
**Obținut (dedus din cod, nereprodus în UI):** Dacă `task.completed` este false, handlerul Cancel apelează `onToggleComplete`; sarcina devine finalizată.
**Atașament:** `bug-03-cancel-toggles-completion.png` (necapturat)
**Severitate:** Medie — starea vizibilă nu mai reflectă acțiunea utilizatorului.
**Prioritate:** P1 — schimbă date fără confirmare.
**Root cause (from code):** `src/components/TaskList.tsx:88-92`, handlerul butonului Cancel apelează `onToggleComplete(task.id)` pentru o sarcină nefinalizată, în loc să închidă doar editorul.

## BUG-04 · Sort · Ordinea priorităților este alfabetică, nu Low–Medium–High

**Descriere:** Opțiunile de sortare sunt etichetate ca ordine după prioritate, dar implementarea compară numele importanțelor ca text.

**Pași de reproducere:**
1. Creează câte o sarcină cu importanțile Low, Medium și High.
2. Selectează `Priority: Low to High`, apoi `Priority: High to Low`.

**Așteptat:** Prima opțiune afișează Low, Medium, High; a doua afișează High, Medium, Low.
**Obținut (dedus din cod, nereprodus în UI):** Compararea lexicală produce High, Low, Medium; ordinea inversă produce Medium, Low, High.
**Atașament:** `bug-04-importance-sort-order.png` (necapturat)
**Severitate:** Medie — sarcinile urgente pot apărea în loc neașteptat.
**Prioritate:** P2 — rezultatul sortării contrazice eticheta controlului.
**Root cause (from code):** `src/App.tsx:51-56`, comparatorul din `sortedTasks` folosește `importance.localeCompare`, care sortează etichetele alfabetice, nu ordinea de prioritate.

## BUG-05 · Persistence · Modificările unei sarcini nu se păstrează după refresh

**Descriere:** Adăugarea scrie în `localStorage`, dar finalizarea, editarea și ștergerea actualizează numai starea React.

**Pași de reproducere:**
1. Creează o sarcină și schimbă-i starea prin Mark Done sau editeaz-o.
2. Reîncarcă pagina.

**Așteptat:** Starea și valorile salvate rămân neschimbate după reîncărcare.
**Obținut (dedus din cod, nereprodus în UI):** La pornire se încarcă valoarea anterioară din `localStorage`; modificările făcute prin finalizare, editare sau ștergere nu au fost scrise acolo și se pierd ori reapar date vechi.
**Atașament:** `bug-05-changes-lost-after-refresh.png` (necapturat)
**Severitate:** Mare — utilizatorul poate pierde modificări confirmate.
**Prioritate:** P1 — afectează persistența datelor.
**Root cause (from code):** `src/App.tsx:33-46`, `handleToggleComplete`, `handleDeleteTasks` și `handleEditTask` schimbă numai `tasks`; singurul `localStorage.setItem` este în `handleAddTask`, la `src/App.tsx:27-30`.
