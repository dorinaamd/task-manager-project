# Bug Report — Daybreak Tasks

**Mediu:** build local v0.0.0 (`npm run dev`), <http://localhost:5173>, Chromium / Playwright 1.65.2.  
**Precondiții generale:** aplicația este deschisă; task-urile necesare se creează din formularul principal.  
**Teste automate:** `tests/top-10-complex.spec.ts`

---

## BUG-01 · Task creat fără titlu

**Descriere:** Formularul acceptă titlu gol sau format doar din spații.

**Pași:**
1. Deschide aplicația.
2. Lasă gol câmpul „What do you need to do?” și apasă „Create Task”.
3. Repetă pasul cu un titlu format doar din spații.

**Rezultat așteptat:** Nu se creează niciun task; apare o validare sau butonul este dezactivat.  
**Rezultat actual:** Se creează task-uri cu titlu gol, afișate ca niște carduri fără denumire.  
**Severitate / Prioritate:** High / P1

---

## BUG-02 · Ștergerea unui task șterge toate task-urile cu același titlu

**Descriere:** Ștergerea se face după titlu, nu după ID-ul unic al task-ului.

**Pași:**
1. Creează două task-uri cu titlul „testare” (opțional cu priorități/categorii diferite).
2. Apasă „Delete” la primul task.

**Rezultat așteptat:** Dispare doar task-ul la care s-a apăsat „Delete”; al doilea rămâne.  
**Rezultat actual:** Dispar ambele task-uri cu titlul „testare”.  
**Severitate / Prioritate:** High / P1

---

## BUG-03 · Dropdown-urile din editare nu afișează selecția nouă

**Descriere:** La editare, selecturile Importance și Category revin vizual la valorile vechi.

**Pași:**
1. Creează un task cu Importance „Medium” și Category „Work”.
2. Apasă „Edit”.
3. Selectează Importance „High” și Category „Social”.

**Rezultat așteptat:** Selecturile afișează „High” și „Social” înainte de salvare.  
**Rezultat actual:** Selecturile rămân pe „Medium” și „Work”; schimbarea nu este vizibilă.  
**Severitate / Prioritate:** Medium / P2

---

## BUG-04 · Sortarea nu se actualizează după editarea priorității

**Descriere:** După modificarea importanței unui task, lista nu este re-sortată.

**Pași:**
1. Creează „Alpha” cu Importance „Low” și „Beta” cu Importance „Medium”.
2. Setează sortarea „Priority: Low to High”.
3. Editează „Alpha”, setează Importance „High” și apasă „Save Changes”.

**Rezultat așteptat:** Ordinea devine „Beta” (Medium) → „Alpha” (High).  
**Rezultat actual:** „Alpha” rămâne primul; ordinea nu se modifică.  
**Severitate / Prioritate:** Medium / P2

---

## BUG-05 · Editarea resetează importanța și categoria

**Descriere:** La deschiderea editării, importanța și categoria sunt inițializate cu „Low” și „Hobby”, nu cu valorile task-ului.

**Pași:**
1. Creează un task cu Importance „Medium” și Category „Work”.
2. Apasă „Edit”.
3. Apasă direct „Save Changes”, fără să modifici selecturile.

**Rezultat așteptat:** Task-ul păstrează „Medium” și „Work”.  
**Rezultat actual:** Task-ul devine „Low” și „Hobby”.  
**Severitate / Prioritate:** High / P1

---

## BUG-06 · Ștergerea nu este definitivă

**Descriere:** Ștergerea nu este salvată în localStorage; task-ul reapare după refresh.

**Pași:**
1. Creează un task cu titlul „testare”.
2. Apasă „Delete” la task-ul creat.
3. Reîncarcă pagina (F5).

**Rezultat așteptat:** Task-ul „testare” rămâne șters.  
**Rezultat actual:** Task-ul „testare” reapare în listă.  
**Severitate / Prioritate:** High / P1

---

## BUG-07 · Editarea pierde descrierea și schimbă categoria

**Descriere:** La salvarea unei editări, nota task-ului dispare, iar categoria este resetată.

**Pași:**
1. Creează „testare” cu nota „testarea modificarii”, Importance „Medium” și Category „Work”.
2. Apasă „Edit”.
3. Schimbă Importance în „High” și apasă „Save Changes”.

**Rezultat așteptat:** Nota „testarea modificarii” rămâne afișată, iar Category rămâne „Work”.  
**Rezultat actual:** Nota dispare, iar Category devine „Hobby”.  
**Severitate / Prioritate:** High / P1

---

## BUG-08 · Sortarea priorităților este greșită

**Descriere:** Prioritățile sunt sortate alfabetic, nu după nivelul Low < Medium < High.

**Pași:**
1. Creează „Low priority” (Low), „Medium priority” (Medium) și „High priority” (High).
2. Selectează „Priority: Low to High”.

**Rezultat așteptat:** „Low priority” → „Medium priority” → „High priority”.  
**Rezultat actual:** „High priority” → „Low priority” → „Medium priority”.  
**Observație:** La „High to Low”, ordinea este „Medium priority” → „Low priority” → „High priority”.  
**Severitate / Prioritate:** Medium / P2

---

## BUG-09 · Titlurile editate rămân cu literă mică

**Descriere:** Capitalizarea aplicată la creare nu este aplicată și la editare.

**Pași:**
1. Creează un task cu titlul „testare” (apare „Testare”).
2. Apasă „Edit” și schimbă titlul în „test”.
3. Apasă „Save Changes”.

**Rezultat așteptat:** Titlul devine „Test”.  
**Rezultat actual:** Titlul rămâne „test”.  
**Severitate / Prioritate:** Low / P3

---

## BUG-10 · „Cancel” marchează task-ul ca finalizat

**Descriere:** Anularea editării are ca efect secundar marcarea task-ului ca done.

**Pași:**
1. Creează un task nou (nefinalizat).
2. Apasă „Edit”.
3. Apasă „Cancel”.

**Rezultat așteptat:** Editarea se închide, iar task-ul rămâne nefinalizat.  
**Rezultat actual:** Task-ul este marcat ca finalizat; butonul devine „Mark Undone”.  
**Severitate / Prioritate:** High / P2
