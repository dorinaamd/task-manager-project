
# Rapoarte de bug-uri – Daybreak Tasks

## BUG-01 · Ștergere · Ștergerea simultană a taskurilor cu același titlu

**Descriere:** La ștergerea unui task, toate celelalte taskuri care au același titlu sunt șterse simultan.

**Pași de reproducere:**
1. Creează un task cu titlul „Homework”.
2. Creează încă un task cu același titlu.
3. Apasă butonul „Delete” pentru unul dintre cele două taskuri.
4. Verifică lista de taskuri.

**Rezultat așteptat:** Doar taskul selectat este șters, iar celelalte taskuri rămân în listă.

**Rezultat actual:** Toate taskurile care au același titlu sunt șterse din listă.

**Severitate:** Ridicată, deoarece sunt eliminate neintenționat mai multe taskuri.

**Prioritate:** P2, deoarece funcționalitatea de ștergere afectează și alte taskuri decât cel selectat.

**Cauza-rădăcină:** În fișierul `src/App.tsx`,
funcția `handleDeleteTasks()`, la linia 40,
utilizează titlul în locul identificatorului unic
(ID) pentru ștergerea taskurilor. Astfel, metoda
`filter()` elimină toate taskurile care au același
titlu cu taskul selectat.

---

## BUG-02 · Creare · Posibilitatea creării unui task fără titlu

**Descriere:** Aplicația permite crearea taskurilor fără titlu, deși acesta este un câmp obligatoriu conform cerințelor.

**Pași de reproducere:**
1. Lasă câmpul destinat titlului necompletat.
2. Păstrează valorile implicite pentru importanță și categorie.
3. Apasă butonul „Create Task”.
4. Verifică lista de taskuri.

**Rezultat așteptat:** Aplicația nu permite crearea taskului fără completarea câmpului destinat titlului.

**Rezultat actual:** Taskul este creat chiar dacă titlul nu a fost specificat.

**Severitate:** Medie, deoarece aplicația permite crearea taskurilor cu date nevalide.

**Prioritate:** P2, deoarece nu este respectată o cerință obligatorie a aplicației.

---

## BUG-03 · Sortare · Sortarea incorectă a taskurilor după importanță

**Descriere:** Aplicația nu sortează corect taskurile în funcție de nivelul lor de importanță atunci când sunt selectate opțiunile „Low to High” și „High to Low”.

**Pași de reproducere:**
1. Creează un task cu importanța „Low”.
2. Creează un task cu importanța „Medium”.
3. Creează un task cu importanța „High”.
4. Selectează opțiunea „Priority: Low to High”.
5. Verifică ordinea taskurilor.
6. Selectează opțiunea „Priority: High to Low”.
7. Verifică din nou ordinea taskurilor.

**Rezultat așteptat:**
- Low to High: Low, Medium, High.
- High to Low: High, Medium, Low.

**Rezultat actual:**
- Low to High: High, Low, Medium.
- High to Low: Medium, Low, High.

**Severitate:** Medie, deoarece taskurile nu sunt afișate în ordinea corespunzătoare nivelului de importanță.

**Prioritate:** P3, deoarece taskurile rămân accesibile, chiar dacă sortarea este incorectă.

---

## BUG-04 · Persistența datelor · Reapariția taskurilor șterse după reîncărcarea paginii

**Descriere:** După ștergerea unui task și reîncărcarea paginii, taskul șters reapare în lista de taskuri.

**Pași de reproducere:**
1. Creează un task.
2. Apasă butonul „Delete” pentru taskul creat.
3. Verifică dacă taskul a dispărut din listă.
4. Reîncarcă pagina.
5. Verifică din nou lista de taskuri.

**Rezultat așteptat:** Taskul șters nu mai apare în listă după reîncărcarea paginii.

**Rezultat actual:** Taskul șters reapare în listă după reîncărcarea paginii.

**Severitate:** Ridicată, deoarece operația de ștergere nu este persistentă.

**Prioritate:** P2, deoarece utilizatorul nu poate elimina permanent taskurile prin operația de ștergere testată.

**Cauza-rădăcină:** În fișierul `src/App.tsx`,
funcția `handleDeleteTasks()`, la liniile 39–41,
actualizează lista de taskuri prin `setTasks()`,
fără a actualiza datele din `localStorage`.
La reîncărcarea paginii, funcția
`getTasksFromLocalStorage()` citește datele
salvate anterior, inclusiv taskurile șterse.
Din această cauză, taskurile șterse reapar
în lista de taskuri.