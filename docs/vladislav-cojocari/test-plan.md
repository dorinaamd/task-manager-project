# Planul de testare — Toolshop, sprintul 08–12.12.2026

**Autor:** Cojocari Vladislav, TI-241
**Site:** <https://practicesoftwaretesting.com/> · urmează [Strategia de testare](test-strategy.md)

## 1. Domeniu

**IN:** coș (adăugare, schimbarea cantității, eliminare), checkout până la pasul de plată, înregistrare, autentificare, căutare, filtrare după categorie și preț, sortare.

**OUT:**
- plata efectivă — site-ul nu procesează plăți reale;
- panoul de administrare — nu este accesibil public;
- facturile și istoricul comenzilor — depind de comenzi finalizate, pe care nu le putem crea fără plată.

## 2. Risc și ordine

| Funcționalitate | Probabilitate | Impact | Ordine |
|---|---|---|---|
| Coș: cantitate și eliminare | Ridicată | Ridicat | 1 |
| Checkout până la plată | Medie | Ridicat | 2 |
| Înregistrare (validarea câmpurilor) | Ridicată | Mediu | 3 |
| Autentificare | Medie | Mediu | 4 |
| Filtrul de preț | Medie | Mediu | 5 |
| Căutare și sortare | Scăzută | Mediu | 6 |

Ordinea urmează riscul (probabilitate × impact), nu ordinea din meniul site-ului. Probabilitățile sunt estimări pentru laborator, nu statistici ale site-ului.

## 3. Abordare

Conform Strategiei: EP + BVA pe cantitatea din coș și pe câmpurile de înregistrare (lungimi 1–2 și 50–51 de caractere, ca în Lab 4); tranziții de stare pe coș; 30 de minute de testare exploratorie pe checkout.
Verificare nefuncțională: checkout-ul parcurs doar cu tastatura și pagina coșului la 320 px.

## 4. Mediu și date

- Chrome și Edge, desktop și emulare mobilă 375 px / 320 px.
- Trei conturi de test create la începutul sprintului.
- Date pregătite: un coș cu 3 produse diferite, un produs adăugat de 2 ori, un e-mail deja înregistrat.

## 5. Cine și când

| Persoană | Funcționalități | Termen |
|---|---|---|
| Cojocari Vladislav | Coș și checkout (ordinea 1–2) | 09.12.2026 |
| Cojocari Vladislav | Înregistrare și autentificare (3–4) | 10.12.2026 |
| Cojocari Vladislav | Filtre, căutare, sortare, verificările nefuncționale (5–6) | 11.12.2026 |

## 6. Riscuri pentru plan

- Site-ul demo este comun și poate fi resetat sau modificat de alți utilizatori: fiecare test își creează datele de care are nevoie (cont, coș) și nu se bazează pe date existente.
- Site-ul poate fi lent sau indisponibil: se testează întâi coșul și checkout-ul; dacă site-ul cade, se reiau cazurile cu risc ridicat a doua zi.

## 7. Criterii de ieșire

- [ ] Toate cazurile de test cu risc ridicat (ordinea 1–3) au fost executate
- [ ] 0 defecte Critical deschise
- [ ] Fiecare defect Major deschis are un responsabil și o captură de ecran
- [ ] Cel puțin 90% dintre cazurile planificate au trecut
- [ ] Verificările nefuncționale (tastatură, 320 px) au un rezultat notat
