# Laboratorul 10 · Teste automate cu Playwright — Damian Cristian, TI-241

## Rezultatele testelor

| # | Test | Funcționalitate / regulă | Rezultat |
| :-- | :--- | :--- | :--- |
| 1 | aplicația se deschide cu titlul Daybreak Tasks și o listă goală | smoke | Pass |
| 2 | F1: un task creat își afișează titlul, importanța și categoria | F1 | Pass |
| 3 | R3/R4/R5: un task creat fără a schimba câmpurile este Medium, Work și nefinalizat | R3, R4, R5 | Pass |
| 4 | R1: un titlu gol nu trebuie să creeze un task | R1 | **FAIL** |
| 5 | R6: prima literă a titlului devine majusculă | R6 | Pass |
| 6 | F4: Mark Done / Mark Undone schimbă starea task-ului | F4 | Pass |
| 7 | F5: filtrarea după categorie afișează doar task-urile potrivite | F5 | Pass |
| 8 | F6: „Priority: Low to High” ordonează task-urile Low, Medium, High | F6 | **FAIL** |
| 9 | F1: task-urile create rămân în listă după reîncărcarea paginii | F1 | Pass |
| 10 | F2: ștergerea unuia din două task-uri cu același titlu îl păstrează pe celălalt | F2 | **FAIL** |

Rezumatul rulării: `3 failed, 7 passed`. Am rulat de trei ori la rând și rezultatele au fost aceleași, deci testele nu sunt instabile (flaky). Fiecare eșec vine dintr-un bug real al aplicației, explicat mai jos.

## Eșecul 1 – se creează un task cu titlu gol (R1)

- **Pași**: Deschid aplicația. Las câmpul titlului gol. Apăs **Create Task**.
- **Așteptat**: Nu se creează niciun task (numărul de `.task-item` = `0`), pentru că R1 spune că titlul este obligatoriu.
- **Obținut**: `1`. Apare un card fără titlu (doar „Importance: Medium” și „Category: Work”).
- **Dovadă**:

  ![titlul gol creează un task](empty-title.png)

- **Cauza în cod**: `src/components/TaskForm.tsx`, `handleSubmit` (liniile 19-31), construiește task-ul și apelează `onAddTask(newTask)` fără să verifice `title`. Câmpul (liniile 41-47) nu are atributul `required`, iar butonul de trimitere (liniile 81-87) nu este dezactivat niciodată. Primește doar clasa `cursor-not-allowed` când titlul e gol (linia 84), deci pare blocat, dar trimite totuși formularul.

## Eșecul 2 – „Priority: Low to High” sortează alfabetic (F6)

- **Pași**: Creez „Medium task” (Medium), „High task” (High), „Low task” (Low). Las sortarea pe **Priority: Low to High**.
- **Așteptat**: Ordinea `Low task`, `Medium task`, `High task`.
- **Obținut**: Ordinea `High task`, `Low task`, `Medium task`.
- **Dovadă**:

  ![sortarea este alfabetică](sort-low-to-high.png)

- **Cauza în cod**: `src/App.tsx`, liniile 51-57, sortează cu `a.importance.localeCompare(b.importance)` (linia 53). Astfel se compară cuvintele „High”, „Low” și „Medium” ca text, deci ordinea este alfabetică (H < L < M), nu după prioritate. Nici „High to Low” (linia 55) nu este corect: dă Medium, Low, High. Sortarea are nevoie de un rang pentru fiecare nivel, de exemplu `{ Low: 1, Medium: 2, High: 3 }`.

## Eșecul 3 – ștergerea unui task șterge toate task-urile cu același titlu (F2)

- **Pași**: Creez „Go jogging” (Hobby) și „Go jogging” (Work). Apăs **Delete** pe primul card.
- **Așteptat**: Rămâne un singur task (numărul de `.task-item` = `1`).
- **Obținut**: `0`. Ambele task-uri au dispărut.
- **Dovadă**:

  ![ambele task-uri cu același titlu șterse](delete-same-title.png)

- **Cauza în cod**: `src/components/TaskList.tsx`, linia 113, apelează `onDeleteTask(task.title)`, adică trimite titlul în loc de `task.id`, care este unic. Apoi `src/App.tsx`, `handleDeleteTasks` (liniile 39-41), șterge toate task-urile cu titlul respectiv: `tasks.filter(task => task.title !== title)`. Titlurile nu sunt unice, deci se șterg ambele. Ștergerea trebuie să folosească `task.id`, la fel ca `handleToggleComplete` (linia 35).
