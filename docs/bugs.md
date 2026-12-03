# Lista bug-urilor — Daybreak Tasks

**Mediu:** build local (`npm run dev`), <http://localhost:5173>, Chromium.  
**Precondiții:** aplicația este deschisă; task-urile se creează din formularul principal.  
**Teste automate:** `tests/top-10-complex.spec.ts`

---

## BUG-01 · Task creat fără denumire

**Pași:**
1. Lasă gol câmpul „What do you need to do?”.
2. Apasă „Create Task”.

**Așteptat:** Nu se creează niciun task.  
**Actual:** Se creează un task fără titlu.  
**Severitate / Prioritate:** High / P1

---

## BUG-02 · Ștergerea șterge toate task-urile cu aceeași denumire

**Pași:**
1. Creează două task-uri cu denumirea „testare”.
2. Apasă „Delete” la primul task.

**Așteptat:** Se șterge doar task-ul selectat; al doilea rămâne.  
**Actual:** Se șterg ambele task-uri.  
**Severitate / Prioritate:** High / P1

---

## BUG-03 · Dropdown-urile din editare nu afișează schimbarea

**Pași:**
1. Creează un task cu Importance „Medium” și Category „Work”.
2. Apasă „Edit”.
3. Selectează Importance „High” și Category „Social”.

**Așteptat:** Dropdown-urile afișează „High” și „Social”.  
**Actual:** Rămân pe „Medium” și „Work”.  
**Severitate / Prioritate:** Medium / P2

---

## BUG-04 · Sortarea nu se face după editarea priorității

**Pași:**
1. Creează „Alpha” cu Low și „Beta” cu Medium.
2. Setează sortarea „Priority: Low to High”.
3. Editează „Alpha”, setează High și apasă „Save Changes”.

**Așteptat:** „Beta” apare înaintea lui „Alpha”.  
**Actual:** „Alpha” rămâne primul; lista nu se re-sortează.  
**Severitate / Prioritate:** Medium / P2

---

## BUG-05 · Editarea resetează importanța și categoria

**Pași:**
1. Creează un task cu Importance „Medium” și Category „Work”.
2. Apasă „Edit”.
3. Apasă direct „Save Changes”.

**Așteptat:** Task-ul păstrează „Medium” și „Work”.  
**Actual:** Task-ul devine „Low” și „Hobby”.  
**Severitate / Prioritate:** High / P1

---

## BUG-06 · Ștergerea nu este definitivă

**Pași:**
1. Creează un task „testare”.
2. Apasă „Delete”.
3. Reîncarcă pagina.

**Așteptat:** Task-ul rămâne șters.  
**Actual:** Task-ul reapare în listă.  
**Severitate / Prioritate:** High / P1

---

## BUG-07 · Editarea pierde nota și schimbă categoria

**Pași:**
1. Creează „testare” cu nota „testarea modificarii”, Importance „Medium” și Category „Work”.
2. Apasă „Edit”.
3. Schimbă Importance în „High” și apasă „Save Changes”.

**Așteptat:** Nota rămâne afișată, iar Category rămâne „Work”.  
**Actual:** Nota dispare, iar Category devine „Hobby”.  
**Severitate / Prioritate:** High / P1

---

## BUG-08 · Sortarea priorităților este greșită

**Pași:**
1. Creează „Low priority” cu Low, „Medium priority” cu Medium și „High priority” cu High.
2. Selectează „Priority: Low to High”.

**Așteptat:** Low priority → Medium priority → High priority.  
**Actual:** High priority → Low priority → Medium priority.  
**Severitate / Prioritate:** Medium / P2

---

## BUG-09 · Titlul editat rămâne cu literă mică

**Pași:**
1. Creează un task „testare” (apare „Testare”).
2. Apasă „Edit” și schimbă titlul în „test”.
3. Apasă „Save Changes”.

**Așteptat:** Titlul devine „Test”.  
**Actual:** Titlul rămâne „test”.  
**Severitate / Prioritate:** Low / P3

---

## BUG-10 · „Cancel” marchează task-ul ca finalizat

**Pași:**
1. Creează un task nou.
2. Apasă „Edit”.
3. Apasă „Cancel”.

**Așteptat:** Task-ul rămâne nefinalizat.  
**Actual:** Task-ul devine finalizat, iar butonul devine „Mark Undone”.  
**Severitate / Prioritate:** High / P2
