# Laboratorul 10 – Rezultatele testării automate cu Playwright

**Student:** Marjina Lilian  
**Grupa:** INFa-241  
**Aplicația:** Daybreak Tasks  
**Browser:** Chromium

## 1. Rezultatele testării

| Test | Cerința verificată | Rezultat |
|---|---|---|
| Încărcarea aplicației | Titlul principal este vizibil | PASS |
| Crearea unei sarcini | Sarcina nouă apare în listă | PASS |
| Importanța implicită | R4 – Medium | PASS |
| Categoria implicită | R5 – Work | PASS |
| Ștergerea sarcinilor duplicate | Se șterge doar sarcina selectată | FAIL |

- Total teste: 5
- Teste trecute: 4
- Teste eșuate: 1
- Rata de succes: 80%

## 2. Defectul identificat

**Titlu:** Ștergerea unei sarcini elimină toate sarcinile cu același titlu.

### Pași de reproducere

1. Am deschis aplicația Daybreak Tasks.
2. Am creat o sarcină cu titlul "Call mom".
3. Am creat încă o sarcină cu același titlu.
4. Am apăsat butonul Delete al primei sarcini.

**Rezultat așteptat:** În listă rămâne o singură sarcină.

**Rezultat actual:** Ambele sarcini dispar din listă.

### Dovada defectului

![Ștergerea sarcinilor duplicate](delete-duplicate.png)

## 3. Analiza cu Trace Viewer

1. Înainte de ștergere, am observat două sarcini cu același titlu.
2. În secțiunea Network nu am identificat nicio cerere DELETE, operația fiind realizată local.
3. Verificarea aștepta o sarcină, dar a identificat 0 sarcini după 5000 ms.

## 4. Identificarea cauzei defectului

Fișier: src/App.tsx, liniile 39-41.

Funcția: handleDeleteTasks.

```typescript
const handleDeleteTasks = (title: string) => {
    setTasks(tasks.filter(task => task.title !== title));
}
```

În fișierul src/components/TaskList.tsx, la linia 113, butonul Delete transmite task.title în loc de task.id.

Am identificat că aplicația șterge sarcinile după titlu, nu după identificatorul unic. Din această cauză, toate sarcinile cu același titlu sunt eliminate.

## 5. Concluzie

În cadrul acestei lucrări de laborator am realizat cinci teste automate utilizând Playwright. Patru teste au trecut cu succes, iar unul a evidențiat un defect funcțional.
