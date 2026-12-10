# Strategia de testare — Daybreak Tasks

**Grupa:** Infa-241
**Aplicație:** Daybreak Tasks (React + TypeScript, aplicație front-end fără backend)

## 1. Obiectiv

Verificăm că utilizatorul poate administra sarcini zilnice și că datele, stările și valorile afișate rămân corecte în fluxurile principale. Testarea este orientată pe comportamentul observabil al interfeței, nu pe modificarea implementării.

## 2. Baza de testare

- Cerințele și funcțiile descrise în `README.md`.
- Interfața Daybreak Tasks și fluxurile Add, Edit, Delete, Mark Done/Mark Undone, filtrare și sortare.
- Codul existent este citit numai pentru confirmarea cauzei-rădăcină a defectelor; `src/` nu se modifică în acest laborator.

## 3. Domeniu și priorități

### În domeniu

- Crearea sarcinilor cu titlu și importanță.
- Capitalizarea primei litere a titlului.
- Valorile implicite și câmpurile opționale.
- Editarea și ștergerea sarcinilor, inclusiv sarcini cu același titlu.
- Finalizarea și anularea finalizării.
- Filtrarea după categorie și sortarea după importanță.
- Păstrarea datelor după reîncărcarea paginii.

### În afara domeniului

- API, autentificare, sincronizare între dispozitive și funcții de backend (aplicația nu are backend).
- Modificări sau reparații în codul aplicației.

### Prioritizare bazată pe risc

1. **Ridicat:** pierderea sau alterarea datelor la editare, ștergere ori reîncărcare.
2. **Ridicat:** starea de finalizare modificată fără intenția utilizatorului.
3. **Mediu:** creare și validare incorectă a sarcinilor.
4. **Mediu:** filtrare și sortare care afișează rezultate greșite.
5. **Scăzut:** aspect și lizibilitate la dimensiuni uzuale de ecran.

## 4. Abordare

- Testare manuală exploratorie în browser, pornind de la scenariile din planul de testare.
- Folosirea unor seturi mici și repetabile de sarcini, cu valori distincte pentru titlu, descriere, importanță și categorie.
- Compararea rezultatului efectiv cu cerința înainte de orice interpretare a codului.
- Pentru fiecare defect: pași de reproducere, rezultat așteptat și obținut, severitate, prioritate și atașament; cauza-rădăcină se adaugă numai după citirea codului relevant.
- Verificare de regresie a fluxului principal după fiecare sesiune de explorare; codul aplicației rămâne nemodificat.

## 5. Mediu

- Windows, Node.js și npm.
- Comanda de pornire: `npm run dev`.
- URL local: `http://localhost:5173/`.
- Browser: Chromium/Edge disponibil pe stația de lucru.
- Datele aplicației sunt locale browserului; se curăță sau se folosesc titluri unice înaintea unei rulări repetate.

## 6. Criterii de intrare și ieșire

**Intrare:** repository-ul este clonat, branch-ul de laborator este activ, dependențele se pot instala, aplicația pornește local, iar cerințele sunt disponibile.

**Ieșire:** scenariile prioritare au rezultat notat; defectele reproductibile au rapoarte complete; cel puțin o cauză-rădăcină este confirmată prin fișier și funcție; rezultatele și limitările mediului sunt consemnate.

## 7. Limitări și presupuneri

- Nu există backend și nu se testează persistență pe server.
- Persistența locală în browser este verificată deoarece aplicația încarcă sarcini din `localStorage`.
- Pentru comportamente care nu sunt specificate explicit în README (de exemplu, editarea sarcinilor finalizate), se notează observația și se evită presupunerea că aplicația ar trebui să schimbe starea.
