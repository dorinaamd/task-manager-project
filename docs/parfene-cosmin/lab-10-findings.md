# Lab 10 - constatari

## Testele mele
| Test                                                   | Regula | Rezultat |
|--------------------------------------------------------|--------|----------|
| the app loads and shows its heading                    | —      | Pass     |
| a new task appears in the list                         | —      | Pass     |
| importance defaults to Medium                          | R4     | Pass     |
| category defaults to Work                              | R5     | Pass     |
| deleting one of two same-title tasks leaves the other  | —      | FAIL     |

## Problema: Delete sterge toate task-urile cu acelasi titlu
- Pasi: am adaugat "Call mom" de doua ori, apoi am apasat Delete pe primul card.
- Asteptat: sa ramana 1 task. Primit: 0, s-au sters ambele.
- Dovada: ![screenshot](delete-duplicate.png)
- Cauza: in `components/TaskList.tsx` butonul Delete trimite `task.title` la `onDeleteTask`, iar `handleDeleteTasks` din `App.tsx` filtreaza task-urile dupa titlu. Deci daca doua task-uri au acelasi nume, pleaca amandoua.
- Cum s-ar repara: sa se trimita si sa se filtreze dupa `id`, care e unic pentru fiecare task, nu dupa titlu.

## Ce am vazut in trace
- Inainte de click pe Delete erau 2 carduri, dupa click 0.
- La ultimul `toHaveCount(1)` testul a tot incercat 5 secunde, gasea de fiecare data 0 elemente si a dat timeout.
- In Network nu apare niciun request pentru stergere. Aplicatia nu are server, task-urile stau in browser, deci bug-ul e direct in codul din frontend.
