# Strategia de testare SauceDemo

Oprea Alexandru · INFa-241

## Observații din laboratorul 7

| ID | Pagină și observație din laboratorul 7 | Consecință pentru plan |
| --- | --- | --- |
| SD01 | Catalog: pictograma coșului este sărită la navigarea cu Tab | Regresie prioritară exclusiv cu tastatura |
| SD02 | Catalog: butonul Open Menu nu are focus vizibil | Criteriu explicit de focus și retestare |
| O3 | Checkout accesibil cu coș gol după eliminare | Clarificarea regulii înainte de a decide Pass/Fail |
| O4 | Captură login mobil: mesajul de acces neautentificat apare tăiat | Reproducere și verificarea lizibilității la 375×812 |
| O5 | Finalizare observată în Edge și Brave. Avertismente diferite în consolă | Înregistrarea versiunilor și compararea aceluiași flux |

În laboratorul 7 am putut parcurge fluxul pe mobil fără să derulez pe orizontală. Mai am de verificat dacă pot termina comanda folosind doar tastatura. Pentru O3 și O4 verific întâi regula coșului gol și dacă mesajul apare tăiat și la o nouă încercare.

## 1. Scop și domeniu

Verificarea fluxului autentificare–catalog–coș–checkout și a utilizării prin tastatură și pe ecrane mici. Sunt excluse plățile reale, expedierea reală și site-urile sociale externe: aplicația este demonstrativă, iar serviciile externe nu sunt controlate de echipă.

## 2. Tehnici

Partiționare în clase de echivalență pentru câmpuri goale/completate și conturi valide/blocate. Tabel de decizie pentru autentificare. Tranziții de stare pentru coș și checkout. Verific cum se mută focusul cu Tab și dacă pagina încape pe ecranul telefonului. Analiza valorilor-limită se aplică numai limitelor confirmate în cerințe.

## 3. Niveluri și tipuri

Testare de sistem prin interfață: funcțională și regresie pe fluxurile prioritare. Verificări nefuncționale: tastatură și focus, Lighthouse, afișare responsive și compatibilitate în două browsere distincte.

## 4. Mediu și date

Mediu public SauceDemo, conturi demonstrative și date fictive. Se înregistrează browserul, versiunea, dimensiunea ferestrei și profilul rețelei. Se resetează coșul între scenarii. Nu se introduc date bancare sau date ale clienților reali.

## 5. Instrumente

Browser DevTools pentru consolă, emulare și Lighthouse. Capturi pentru dovezi. Strategia și planul se păstrează ca Markdown, cu istoric Git. Rapoartele de bug conțin pași, așteptat, obținut, mediu și atașament, în același folder de documentație.

## 6. Priorități și reguli

Se verifică întâi integritatea coșului și checkout-ul, apoi accesibilitatea tastaturii și autentificarea. Defectele sunt evaluate după impact și probabilitate. Dacă rămâne un defect critic sau major, recomand amânarea lansării. Se revizuiesc riscurile după fiecare defect nou și înaintea raportului final.
