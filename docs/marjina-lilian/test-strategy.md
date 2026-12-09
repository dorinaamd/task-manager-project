# Strategia de testare – SauceDemo

## 1. Scop și domeniu

Verific autentificarea, catalogul, coșul și checkout-ul, inclusiv accesibilitatea și compatibilitatea. Exclud serviciile externe, infrastructura și tranzacțiile reale.

## 2. Tehnici

Aplic EP și BVA la câmpurile de autentificare și checkout (limite confirmate), tabele de decizie pentru conturi și parole, tranziții de stare pentru checkout, Pairwise pentru conturi, browsere și lățimi, plus testare exploratorie.

## 3. Niveluri și tipuri

Testare la nivel de sistem: smoke, funcțională pozitivă/negativă și regresie. La fiecare lansare: Lighthouse (două rulări Desktop și una Mobile), tastatură, 375/320 px și Chrome/Edge la dimensiuni egale. Repet verificarea manuală chiar dacă Accessibility este 100 (L7-01, L7-02).

## 4. Mediu și date

Site demo, Chrome și Edge cu versiuni notate, ferestre egale și stare de coș resetată. Folosesc conturile standard_user, locked_out_user, problem_user, error_user, performance_glitch_user și visual_user după scop, parola demo și date fictive. Fără date personale reale.

## 5. Instrumente

Păstrez cazurile de test, rezultatele și defectele în documente Word, cu ID, pași, rezultat și capturi. Folosesc Chrome DevTools, Lighthouse, Console și Device Mode pentru verificări și PictRider pentru Pairwise.

## 6. Priorități și reguli

Testez întâi checkout-ul, apoi autentificarea și coșul, deoarece blocarea lor împiedică achiziția. Nicio lansare cu defect Critical deschis; păstrez dovezi pentru fiecare rezultat și nu declar PASS pentru un test neexecutat. Revizuiesc strategia la schimbări majore.
