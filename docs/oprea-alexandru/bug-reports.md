# Testare exploratorie · Daybreak Tasks

Oprea Alexandru · INFa-241 · 11 decembrie 2026

Am verificat versiunea `ac3f456` în Chromium 158 pe Linux, cu o listă inițial goală. Pentru fiecare caz am comparat datele introduse cu cele de pe cardurile afișate.

## BUG-01 · Delete elimină toate sarcinile cu același titlu

**Descriere.** Două întâlniri cu ore diferite dispar la o singură apăsare pe Delete.

**Pași de reproducere**

1. Creează o sarcină cu titlul „Sedinta” și nota „Ora 09”.
2. Creează alta cu același titlu și nota „Ora 15”.
3. Verifică prezența ambelor carduri și apasă Delete pe primul.

**Rezultat așteptat.** Rămâne cardul cu nota „Ora 15”.

**Rezultat obținut.** Lista este goală.

**Dovadă.** Numărul de carduri `.task-item` trece de la 2 la 0. Testul de regresie din laboratorul 10 reproduce situația.

**Severitate.** Majoră. Utilizatorul pierde și o sarcină pe care nu a selectat-o.

**Prioritate.** P1. Titlurile repetitive sunt permise, iar ștergerea nu cere confirmare.

**Cauză.** În [TaskList.tsx](../../src/components/TaskList.tsx), butonul transmite `task.title`. În [App.tsx](../../src/App.tsx), `handleDeleteTasks` păstrează doar elementele pentru care `task.title !== title`. Ambele titluri coincid. Transmiterea și compararea identificatorului unic ar limita ștergerea la cardul ales.

## BUG-02 · Salvarea fără modificări resetează datele sarcinii

**Descriere.** Deschiderea editorului și salvarea imediată modifică patru proprietăți.

**Pași de reproducere**

1. Adaugă „Agenda” cu nota „Sala B”, importanța High și categoria Home.
2. Apasă Mark Done. Verifică apariția butonului Mark Undone.
3. Apasă Edit și apoi Save Changes fără să schimbi vreun câmp.

**Rezultat așteptat.** Nota, importanța, categoria și starea de finalizare se păstrează.

**Rezultat obținut.** Nota dispare, importanța devine Low, categoria devine Hobby și sarcina reapare ca nefinalizată.

**Dovadă.** Am comparat același card înainte și după salvare.

| Moment | Notă | Importanță | Categorie | Buton |
| --- | --- | --- | --- | --- |
| Înainte | Sala B | High | Home | Mark Undone |
| După Cancel | Sala B | High | Home | Mark Undone |
| După Save Changes | goală | Low | Hobby | Mark Done |

**Severitate.** Majoră. Salvarea pierde informații și redeschide o sarcină finalizată.

**Prioritate.** P1. Defectul afectează editarea obișnuită, chiar și când utilizatorul acceptă valorile afișate.

**Cauză.** În [TaskList.tsx](../../src/components/TaskList.tsx), `handleEdit` inițializează descrierea cu șirul gol, importanța cu Low și categoria cu Hobby. Listele afișează valorile din obiectul inițial. La salvare, `handleSaveEdit` preia valorile din starea editorului și setează `completed` la false.

## BUG-03 · Create Task acceptă un titlu gol

**Descriere.** Cerința R1 impune un titlu, dar formularul permite adăugarea unui card fără titlu.

**Pași de reproducere**

1. Lasă titlul și nota goale.
2. Păstrează valorile implicite și apasă Create Task.

**Rezultat așteptat.** Formularul blochează salvarea și semnalează câmpul obligatoriu.

**Rezultat obținut.** Apare un card fără titlu.

**Dovadă.** Textul cardului este `Importance: Medium  Category: Work  Mark Done Delete Edit`.

**Severitate.** Medie. Cardurile fără titlu se disting greu.

**Prioritate.** P2. Utilizatorul poate evita problema completând câmpul.

**Cauză.** În [TaskForm.tsx](../../src/components/TaskForm.tsx), clasa `cursor-not-allowed` schimbă aspectul cursorului. Funcția `handleSubmit` apelează `onAddTask` inclusiv pentru titlul gol.
