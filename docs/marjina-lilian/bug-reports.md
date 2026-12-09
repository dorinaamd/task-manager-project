# Rapoarte de bug – Daybreak Tasks

Analiză statică a codului din main. Rezultatele obținute sunt predicții din cod; reproducerea locală și capturile sunt în așteptare.

## BUG-01 · Delete șterge toate sarcinile cu același titlu

**Descriere:** Ștergerea este bazată pe titlu, nu pe identificator unic.

**Pași de reproducere:**

1. Creez două sarcini cu titlul „Testare”, descrieri A și B.
2. Apăs Delete numai la sarcina A.

**Așteptat:** Sarcina B rămâne în listă.

**Obținut (analiză statică):** Conform codului, ambele sarcini dispar.

**Atașament:** de adăugat după reproducerea locală (BUG-01.png).

**Severitate:** Mare – pierdere de sarcini distincte.

**Prioritate:** P1 – risc de pierdere a datelor.

**Root cause (from code):** src/components/TaskList.tsx: onClick={() => onDeleteTask(task.title)}; src/App.tsx: handleDeleteTasks(title), setTasks(tasks.filter(task => task.title !== title)). Filtrarea elimină fiecare sarcină cu titlul transmis.

## BUG-02 · Editarea titlului resetează alte câmpuri

**Descriere:** Inițializarea formularului de editare și salvarea nu păstrează valorile inițiale.

**Pași de reproducere:**

1. Creez „Raport” cu descriere „Text”, High, Home.
2. Apăs Mark Done.
3. Apăs Edit, schimb doar titlul în „Raport nou”.
4. Apăs Save Changes.

**Așteptat:** Descrierea, High, Home și starea Done rămân neschimbate.

**Obținut (analiză statică):** Conform codului: descriere goală, Low, Hobby și completed=false.

**Atașament:** de adăugat după reproducerea locală (BUG-02.png).

**Severitate:** Mare – modificări neintenționate ale datelor.

**Prioritate:** P1 – afectează integritatea sarcinilor.

**Root cause (from code):** src/components/TaskList.tsx: handleEdit() setează editDescription la șir gol, editImportance la Low și editLabel la Hobby; handleSaveEdit() transmite completed: false. src/App.tsx: handleEditTask() înlocuiește sarcina.

## BUG-03 · Cancel marchează o sarcină ca finalizată

**Descriere:** Anularea editării poate schimba starea unei sarcini nefinalizate.

**Pași de reproducere:**

1. Creez sarcina „Verificare” și o las nefinalizată.
2. Apăs Edit.
3. Apăs Cancel.

**Așteptat:** Sarcina rămâne nefinalizată.

**Obținut (analiză statică):** Conform codului, sarcina devine finalizată (Mark Undone).

**Atașament:** de adăugat după reproducerea locală (BUG-03.png).

**Severitate:** Medie – stare modificată fără intenție.

**Prioritate:** P2 – afectează urmărirea sarcinilor.

**Root cause (from code):** src/components/TaskList.tsx: handlerul Cancel apelează onToggleComplete(task.id) dacă !task.completed; src/App.tsx: handleToggleComplete() inversează completed.
