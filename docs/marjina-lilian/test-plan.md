# Planul de testare – SauceDemo, Sprint 1

Sprint propus: 26.11–02.12.2026. Obiectiv: verificarea fluxului de cumpărare și a riscurilor observate în laboratorul 7. Acesta este un plan, nu un raport de execuție.

## 1. Domeniu

IN: checkout, autentificare, coș și catalog (listă, sortare și detalii produs). Verific și accesibilitatea, adaptarea la mobil și compatibilitatea acestor fluxuri.

OUT: meniul About și linkurile externe (nu controlez destinațiile); plăți reale și infrastructură (în afara mediului demo). Auditul SEO este amânat, deoarece prioritatea este fluxul de cumpărare.

## 2. Risc și ordine

Probabilitate și impact: H = mare (3), M = mediu (2), L = mic (1). Scor = probabilitate × impact. La egalitate prioritizez pierderea unei achiziții. Evaluările sunt estimări de planificare.


| Ordine | Funcționalitate / risc | Prob. | Impact | Scor |
| --- | --- | --- | --- | --- |
| 1 | Checkout: fluxul poate fi blocat de navigarea cu tastatura (L7-01). | H | H | 9 |
| 2 | Autentificare: accesul poate fi împiedicat de focus sau validare (L7-01). | H | H | 9 |
| 3 | Coș: produs sau cantitate incorectă poate afecta comanda. | M | H | 6 |
| 4 | Catalog: redirecționare, 404 sau afișare mobilă necorespunzătoare (L7-03–05). | H | M | 6 |


## 3. Abordare

Aplic EP/BVA la formulare, tabel de decizie la autentificare și tranziții de stare la checkout; verific adăugarea/eliminarea în coș. Repet fluxul cu tastatura și compar Chrome/Edge la aceeași lățime și stare (L7-01, L7-05); rulez Lighthouse și verific 375/320 px, inclusiv catalogul (L7-02–04).

## 4. Mediu și date

Windows, Chrome și Edge, versiuni consemnate la execuție; standard_user, locked_out_user și performance_glitch_user; secret_sauce, parolă greșită și câmpuri goale; coș gol și cu 1 sau 6 produse; Ana, Popescu, 2001 ca date fictive.

## 5. Cine și când


| Responsabil | Activitate | Termen |
| --- | --- | --- |
| Eu | Pregătire date, checkout și tastatură | 26–27.11.2026 |
| Eu | Autentificare și coș | 28–29.11.2026 |
| Eu | Catalog, Lighthouse, mobil, Chrome/Edge | 30.11–01.12.2026 |
| Eu | Retestare, regresie și verificare criterii de ieșire | 02.12.2026 |


## 6. Riscuri pentru plan

1. Site-ul demo sau rețeaua poate deveni indisponibilă: pregătesc documentația offline și reprogramez verificările blocate, fără a le marca PASS.

2. Actualizarea aplicației sau a browserului poate schimba rezultatele: consemnez versiunile și repet toate cazurile cu risc H pe versiunea finală.

## 7. Criterii de ieșire

- [ ] E1. 100% dintre cazurile planificate pentru funcționalitățile cu risc H (probabilitate sau impact H) sunt executate, cu rezultat consemnat.

- [ ] E2. Există 0 defecte Critical deschise în registrul de defecte.

- [ ] E3. Cel puțin 90% dintre toate cazurile planificate au rezultat PASS (PASS / total planificat × 100); cazurile blocate sau neexecutate nu se numără ca PASS.
