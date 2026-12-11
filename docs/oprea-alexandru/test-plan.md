# Plan de testare SauceDemo

Oprea Alexandru · INFa-241 · Sprint propus 16–20 noiembrie 2026. Activitățile și criteriile de mai jos sunt planificate. Nu constituie rezultate de execuție.

## 1. Domeniu IN și OUT

IN: autentificare, catalog și sortare, adăugare/eliminare din coș, formular checkout, total și finalizare, navigare prin tastatură pe acest flux. Motiv: acestea permit și confirmă comanda demonstrativă.

OUT: pagina individuală de produs (amânată pentru un sprint separat). Linkuri sociale și servicii externe (în afara controlului). Generarea PDF (cerință neconfirmată). Securitate ofensivă, plăți și livrări reale (în afara aplicației demonstrative și a obiectivului).

## 2. Riscuri și ordine

Probabilitate și impact: Mare=3, Medie=2, Mică=1. Scor=P×I. Scor 6–9: ridicat. 3–4: mediu. 1–2: scăzut. La egalitate, integritatea comenzii precedă confortul vizual. Evaluările sunt priorități de planificare.

| Rang | Funcție și risc | Probabilitate | Impact | Scor | Legătură cu laboratorul 7 |
| --- | --- | --- | --- | --- | --- |
| 1 | Coș și checkout: produse sau total incorect | Medie | Mare | 6 | Coș gol poate intra în checkout. Regula trebuie clarificată |
| 2 | Tastatură: coș inaccesibil fără mouse | Mare | Medie | 6 | SD01: focusul sare peste pictograma coșului |
| 3 | Autentificare: acces greșit ori mesaj ilizibil | Medie | Medie | 4 | Mesajul la acces neautentificat apare tăiat în captura mobilă |
| 4 | Meniu: focus invizibil și orientare pierdută | Medie | Medie | 4 | SD02: lipsă indicator vizibil de focus |
| 5 | Catalog și sortare: ordine sau afișare incorectă | Mică | Medie | 2 | Afișare portret/peisaj observată. Fără blocaj raportat |

## 3. Abordare

Se execută fluxul de comandă și tranzițiile coșului, apoi regresia SD01 și SD02 exclusiv cu tastatura. Autentificarea și formularul folosesc clase valide/invalide și combinații de câmpuri goale. Verific afișarea la 320×568, 375×812 și 568×320, două browsere, consola și Lighthouse local (două rulări desktop, una mobil), plus checkout cu Slow 4G.

## 4. Mediu și date

https://www.saucedemo.com/ — Edge și Brave, cu versiuni exacte înregistrate la execuție. Profil curat, extensii dezactivate. Cont principal standard_user și cont negativ locked_out_user. Date fictive: Test / Student / MD-2000. Produs: Sauce Labs Backpack. Scenarii cu coș gol, un produs și două produse diferite. Se citește prețul afișat la rulare și se verifică suma și taxa afișată. Rata fiscală nu se presupune fără cerință.

## 5. Cine și când

| Data propusă | Responsabil | Activitate și rezultat |
| --- | --- | --- |
| 16.11.2026 | Oprea Alexandru | Confirmarea regulilor, inventarul scenariilor și mediului |
| 17.11.2026 | Oprea Alexandru | Coș, checkout, total și finalizare. Jurnal și capturi |
| 18.11.2026 | Oprea Alexandru | Tastatură SD01/SD02 și autentificare. Rapoarte |
| 19.11.2026 | Oprea Alexandru | Responsive, Edge/Brave, Lighthouse și Slow 4G |
| 20.11.2026 | Oprea Alexandru | Retestare disponibilă, evaluarea criteriilor și raport |

## 6. Riscuri ale planului

1. Indisponibilitatea sau modificarea site-ului public: se consemnează ora și versiunea observabilă, se repetă într-un interval separat. Cazurile afectate rămân blocate, fără rezultat presupus.

2. Lipsa versiunii/browserului ori a unei cerințe confirmate: se pregătesc mediile în prima zi și se solicită clarificarea. Comparațiile incomplete se raportează explicit, iar marchez ca blocate cazurile pentru care nu cunosc rezultatul așteptat.

## 7. Criterii de ieșire

E1. 100% dintre scenariile asociate riscurilor de rang 1 și 2 au rezultat Pass sau Fail, cu pași, mediu și dovadă. Niciunul nu este Blocked sau Not Run.

E2. Zero defecte Critical sau Major deschise pe domeniul IN. Fiecare defect de aceste severități raportat anterior are retestare Pass și dovadă. Major înseamnă pierdere de date, rezultat de comandă greșit ori flux principal imposibil pentru o categorie de utilizatori. Critical înseamnă indisponibilitate generală sau compromiterea datelor.

E3. Cel puțin 90% dintre toate scenariile din inventarul aprobat în prima zi au Pass: rata=Pass/total planificat×100, incluzând Blocked și Not Run în numitor. Toate eșecurile rămase au raport și decizie documentată de acceptare sau amânare.

## Întrebări deschise

1. Trebuie blocată intrarea în checkout cu un coș gol sau numai finalizarea? De răspuns depinde ce consider rezultat corect la testul cu coșul gol.

2. Care sunt limitele de lungime și regulile pentru codul poștal? Am nevoie de aceste limite pentru a testa primul și ultimul cod valid.

3. Este generarea PDF parte a produsului evaluat? Prezența variabilă în capturi nu justifică singură un defect de compatibilitate.

4. Sunt aprobate pragul de 90%, severitățile și calendarul propus? Acestea sunt propuneri de planificare.
