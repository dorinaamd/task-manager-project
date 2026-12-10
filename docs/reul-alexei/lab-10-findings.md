# Constatări — Laboratorul 10

## Teste Playwright

| Test | Rezultat |
|---|---|
| the app loads and shows its heading | Pass |
| a new task appears in the list | Pass |
| importance defaults to Medium | Pass |
| category defaults to Work | Pass |
| deleting one of two same-title tasks leaves the other | Fail intenționat |

## Defect: ștergerea elimină toate task-urile cu același titlu

- **Pași:** adaugă „Call mom” de două ori, apoi apasă Delete pe unul dintre carduri.
- **Așteptat:** rămâne un card.
- **Obținut:** nu mai rămâne niciun card; aserțiunea `toHaveCount(1)` primește 0.
- **Dovadă:** ![Captură după ștergere](delete-duplicate.png)
- **Cauză-rădăcină:** [TaskList.tsx:113](../../src/components/TaskList.tsx#L113) transmite `task.title` la handler. [App.tsx:39-40](../../src/App.tsx#L39-L40) filtrează după titlu și elimină astfel toate task-urile cu acel titlu.

## Observații din trace

- Înainte de click-ul pe Delete sunt 2 carduri. După actualizarea interfeței, verificarea finală vede 0.
- Log-ul pentru `toHaveCount(1)` arată că locatorul a fost rezolvat repetat la 0 elemente, până la expirarea timeout-ului de 5 secunde.
- În Network nu apare nicio cerere de ștergere; sunt doar resursele aplicației/Vite și conexiunea WebSocket Vite. Aplicația este front-end-only, fără API de backend pentru task-uri.

## Validare și artefacte

- Rularea completă a fișierului: 4 teste trecute și 1 eșuat intenționat.
- `npm run build` și `npm run lint`: trecute.
- Captura, trace-ul, video-ul și raportul HTML au fost generate sub `test-results/` și `playwright-report/`; acestea sunt ignorate de Git.
- Cele patru aserțiuni pozitive au fost verificate și prin mutații temporare, apoi restaurate; testele trec în forma finală.
