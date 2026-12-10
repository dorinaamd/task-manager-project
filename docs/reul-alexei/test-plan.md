# Plan de testare — Daybreak Tasks

**Grupa:** Infa-241
**Mediu:** Windows, Node.js, npm, Vite la `http://localhost:5173/`, browser Chromium/Edge

## Date de test

| Set | Titlu introdus | Descriere | Importanță | Categorie |
|---|---|---|---|---|
| A | `review report` | `Read draft` | High | Work |
| B | `review report` | `Discuss findings` | Low | Social |
| C | `buy groceries` | (gol) | Medium | Home |
| D | (gol) | (gol) | Medium | Work |

Pentru repetare, se șterg sarcinile de test sau se folosesc titluri unice. Testele care verifică refresh-ul folosesc aceeași origine și același browser.

## Cazuri de test

| ID | Prioritate | Scenariu și pași | Rezultat așteptat | Rezultat |
|---|---|---|---|---|
| TP-01 | P1 | Creează o sarcină cu setul A. | Sarcina apare o singură dată; prima literă a titlului este majusculă; valorile alese sunt afișate. | De executat |
| TP-02 | P1 | Încearcă să trimiți formularul cu titlul gol (setul D). | Formularul nu creează sarcina și indică faptul că titlul este obligatoriu. | De executat |
| TP-03 | P2 | Creează sarcini cu High, Medium și Low; selectează ambele opțiuni de sortare. | Low to High afișează Low, Medium, High; High to Low afișează High, Medium, Low. | De executat |
| TP-04 | P2 | Creează sarcini în Work și Home; schimbă filtrul pe fiecare categorie și apoi pe All. | Sunt afișate doar sarcinile categoriei selectate; All le afișează pe toate. | De executat |
| TP-05 | P1 | Marchează o sarcină activă ca Done, apoi Mark Undone. | Starea se schimbă la fiecare acțiune și revine la starea inițială. | De executat |
| TP-06 | P1 | Pornește Edit pentru o sarcină activă și apasă Cancel fără alte schimbări. | Editarea se închide; titlul, descrierea, importanța, categoria și starea rămân neschimbate. | De executat |
| TP-07 | P1 | Editează titlul unei sarcini care are descriere, importanță și categorie setate; nu atinge dropdown-urile; salvează. | Numai titlul se schimbă; toate celelalte câmpuri și starea se păstrează. | De executat |
| TP-08 | P1 | Creează două sarcini cu același titlu, apoi șterge una. | Este ștearsă numai sarcina selectată; cealaltă rămâne. | De executat |
| TP-09 | P1 | Creează o sarcină, schimbă-i starea sau câmpurile, reîncarcă pagina. | Sarcina și modificările confirmate rămân disponibile după refresh. | De executat |
| TP-10 | P2 | Creează o sarcină cu titlu valid și descriere goală. | Crearea reușește; descrierea este opțională. | De executat |
| TP-11 | P2 | Creează o sarcină fără a schimba dropdown-urile. | Importanța implicită este Medium, categoria Work, iar starea inițială este activă. | De executat |
| TP-12 | P3 | Verifică formularul, lista și controalele la lățime desktop și la lățime îngustă. | Controalele rămân vizibile și utilizabile, fără suprapuneri care blochează acțiunile. | De executat |

## Criterii de trecere

- Cazurile P1 îndeplinesc rezultatul așteptat.
- Niciun caz nu pierde sau modifică în mod neașteptat datele unei alte sarcini.
- Orice abatere reproductibilă este descrisă în `bug-reports.md` cu pași exacți și rezultat observat.

## Note de execuție

**Verificat:** `npm run build` a trecut; serverul Vite a răspuns cu HTTP 200 la `GET /`, iar pagina conținea titlul Daybreak Tasks.

**Neverificat în UI:** TP-01–TP-12 și reproducerile BUG-01–BUG-05 nu au fost executate în browser în această sesiune; nu există capturi înainte/după. Rapoartele de bug indică explicit că rezultatele sunt deduse din cod, nu observate. Cazurile „De executat” rămân deschise.
