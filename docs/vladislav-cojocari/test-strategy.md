# Strategia de testare — Toolshop (Practice Software Testing)

**Autor:** Cojocari Vladislav, TI-241
**Site:** Practice Software Testing (Toolshop Demo) — <https://practicesoftwaretesting.com/>
**Sursă:** Laboratorul 8 (tema), pe site-ul testat la laboratoarele anterioare (formularul de înregistrare din Lab 4)

## Fișa site-ului

| Element | Descriere |
|---|---|
| Ce este | Magazin online demonstrativ de unelte, construit pentru exersarea testării |
| Funcționalități | Căutare, filtrare după categorie și preț, sortare, pagina produsului, coș, înregistrare, autentificare, checkout |
| Conturi | Conturi de test create de noi sau conturile demo publice; fără date personale reale |
| Restricții | Nu există plăți reale; site-ul este comun, iar datele pot fi modificate de alți utilizatori |

## 1. Scop și domeniu

Verificăm că un vizitator poate găsi un produs, îl poate pune în coș, se poate înregistra și autentifica și poate ajunge la checkout conform regulilor afișate pe site.
**Niciodată în domeniu:** panoul de administrare, plățile reale și datele din backend.

## 2. Tehnici

- **EP + BVA** pe fiecare câmp de formular (înregistrare, autentificare, cantitate în coș, filtrul de preț).
- **Tabel de decizie** pentru regulile de validare ale formularului de înregistrare (câmpuri obligatorii × format).
- **Tranziții de stare** pentru coș (gol → cu produse → checkout → finalizat).
- **Testare exploratorie** (sesiuni de 30 de minute) pentru fiecare funcționalitate nouă.

## 3. Niveluri și tipuri

Nivel de sistem, prin interfața web.
Teste funcționale, plus patru verificări nefuncționale rapide la fiecare versiune: Lighthouse (Performance și Accessibility), navigare doar cu tastatura, lățime de telefon (375 px și 320 px), un al doilea browser.

## 4. Mediu și date

- Browsere: Google Chrome și Microsoft Edge, desktop și emulare mobilă.
- Conturi: doar conturi de test, cu e-mailuri de test (de exemplu `vlad.test+1@example.com`).
- Interzis: date personale reale, carduri reale, modificarea conturilor demo ale altor persoane.

## 5. Instrumente

- Bug-uri: `bug-reports.md` în repozitoriul cursului (GitHub), câte un raport pe secțiune.
- Cazuri de test: tabele Markdown în același repozitoriu.
- Documente: GitHub, pe branch-ul propriu, cu pull request.

## 6. Priorități și reguli

- Se testează mai întâi coșul și checkout-ul, apoi înregistrarea, apoi căutarea și filtrarea: o eroare în coș oprește cumpărarea.
- Nicio versiune nu se consideră gata cu un defect **Critical** deschis.
- Fiecare bug are pași de reproducere, rezultat așteptat și obținut și o captură de ecran.
- Strategia se revizuiește la fiecare etapă majoră a proiectului.
