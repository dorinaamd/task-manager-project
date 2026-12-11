# Laboratorul 10 · Teste automate pentru Daybreak Tasks

Oprea Alexandru · INFa-241 · Chromium 158 · Playwright 1.66.0

Am rulat `npx playwright test tests/oprea-alexandru.spec.ts`. Fiecare test pornește într-un context separat.

| Test | Regula verificată | Rezultat |
| --- | --- | --- |
| Titlul principal | Se afișează Daybreak Tasks | Pass |
| Crearea unei sarcini | Apare cardul Rezerva sala | Pass |
| Importanța inițială | R4 · Medium | Pass |
| Categoria inițială | R5 · Work | Pass |
| Ștergerea unui duplicat | Dispare doar cardul selectat | Fail |

Am modificat temporar valorile așteptate în primele patru teste. Toate au eșuat la verificarea modificată. După restabilirea valorilor corecte am obținut **4 Pass și 1 Fail** în 7 secunde.

## BUG-01 · Ștergerea sarcinilor cu titluri identice

1. Am creat două sarcini „Sedinta”, cu notele „Ora 09” și „Ora 15”.
2. Am verificat că sunt două carduri și am apăsat Delete pe cel cu nota „Ora 09”.
3. Trebuia să rămână cardul „Ora 15”. Ambele carduri au dispărut.

![Lista goală după ștergerea primului card](delete-duplicate.png)

## Analiza execuției

- **Înainte și după clic.** Înainte erau două carduri. După clic erau zero.
- **Jurnal.** Verificarea `toHaveCount(1)` a găsit 0 elemente la încercările repetate, până la expirarea celor 5 secunde. Execuția s-a oprit înainte de verificarea notei.
- **Rețea.** Nu a existat o cerere de ștergere către server. Aplicația modifică lista în starea React.

În [TaskList.tsx](../../src/components/TaskList.tsx), butonul apelează `onDeleteTask(task.title)`. Funcția `handleDeleteTasks` din [App.tsx](../../src/App.tsx) elimină toate elementele cu acel titlu. Pentru remediere, aș transmite `task.id` și aș filtra după ID. Testul verifică și identitatea cardului rămas, astfel încât ștergerea cardului greșit să fie detectată.
