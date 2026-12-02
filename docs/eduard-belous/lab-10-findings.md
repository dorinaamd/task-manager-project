# Находки по лабораторной работе 10

## Мои тесты
| Тест | Правило | Результат |
|------|---------|-----------|
| the app loads and shows its heading | — | Пройден (Pass) |
| a new task appears in the list | — | Пройден (Pass) |
| importance dropdown defaults to Medium | R4 | Пройден (Pass) |
| creates a task with High importance and Home category | — | Пройден (Pass) |
| deleting one of two same-title tasks leaves the other | — | УПАЛ (FAIL) |

## Сбой: удаление стирает все задачи с одинаковым названием
- **Шаги:** дважды добавить задачу «Call mom», нажать Delete на первой карточке.
- **Ожидаемый результат:** остаётся 1 задача. **Фактический результат:** 0 задач.
- **Доказательство:** ![screenshot](delete-duplicate.png)
- **Первопричина:** компонент `src/components/TaskList.tsx` передаёт в `onDeleteTask(task.title)` название задачи вместо уникального ID, а функция `handleDeleteTasks` в `src/App.tsx` фильтрует задачи по полю `title`, из-за чего удаляются сразу все дубликаты.