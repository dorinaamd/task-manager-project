# Laboratorul 9 · Bug-uri găsite în Daybreak Tasks — Damian Cristian, TI-241

Rapoartele complete (pași, rezultat obținut și așteptat, severitate, cauza în cod) sunt în [`bugs.md`](bugs.md). Bug-urile au fost găsite prin testare exploratorie pe http://localhost:5173/ și confirmate prin citirea codului sursă.

| ID | Bug | Severitate | Cauza în cod |
|---|---|---|---|
| BAG1 | Se poate crea un task cu titlu gol | High | `TaskForm.tsx` — `handleSubmit` nu verifică titlul |
| BAG2 | Cu spațiu la început titlul nu primește majusculă; un titlu doar din spații este acceptat | Medium | `TaskForm.tsx` — `capitalize` nu face `trim()` |
| BAG3 | Delete șterge toate task-urile cu același titlu | High | `App.tsx` — filtrează după `title`, nu după `id` |
| BAG4 | Ștergerea, editarea și Done se pierd după refresh | High | `App.tsx` — `localStorage` se salvează doar la adăugare |
| BAG5 | Sortarea după prioritate este greșită | Medium | `App.tsx` — `localeCompare` alfabetic |
| BAG6 | Formularul de editare nu arată nota / importanța / categoria curentă | Medium | `TaskList.tsx` — `handleEdit` pune valori fixe |
| BAG7 | După Save, importanța devine Low și categoria Hobby | High | aceeași cauză ca BAG6 |
| BAG8 | Listele derulante din Edit nu se schimbă vizual | Medium | `TaskList.tsx` — legare greșită a lui `value` |
| BAG9 | Save pe un task finalizat îl face nefinalizat | Medium | `TaskList.tsx` — `handleSaveEdit` pune mereu `completed: false` |
| BAG10 | Cancel în Edit marchează task-ul ca finalizat | High | `TaskList.tsx` — Cancel apelează `onToggleComplete` |
| BAG11 | Edit permite un titlu gol sau cu literă mică | Medium | `TaskList.tsx` — `handleSaveEdit` nu verifică și nu pune majusculă (R1, R6) |
| BAG12 | Cursor greșit pe butonul Edit | Low | `TaskList.tsx` — clasa `cursor-wait` |
| BAG13 | Cursor greșit pe butonul Cancel | Low | `TaskList.tsx` — clasa `cursor-text` |
| BAG14 | Task-urile finalizate arată aproape la fel ca cele active | Low (UX) | contrast de fundal 1,13:1 |

**Total:** 14 bug-uri — 5 High, 6 Medium, 3 Low. Cele High duc toate la pierderea sau stricarea datelor utilizatorului, de aceea Delete, Edit și refresh au prioritatea cea mai mare la testare.
