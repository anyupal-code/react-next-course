# Практическое задание к Уроку 7

## Цель работы
Перевести трекер задач с JavaScript на TypeScript: типизировать props, состояние, события и данные с сервера; убедиться, что компилятор находит ошибки до запуска.

> Готовое решение лежит в папке урока. Задание рассчитано на самостоятельную сборку в отдельной папке (`my-lesson-07`), готовый код открывайте для сверки.

## Что нужно сделать

### Шаг 1. Проект на TypeScript
~~~bash
npm create vite@latest my-lesson-07 -- --template react-ts
cd my-lesson-07
npm install
npm run dev
~~~

Шаблон `react-ts` создаёт `tsconfig.json`, `.tsx`-файлы и `@types/react`. Удалите демо-файлы (`App.css`, `index.css`, `assets`, `vite.svg`), поменяйте `<title>`.

Скопируйте стили из урока 6 (`styles.css`), а `main.tsx` приведите к виду:

~~~tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

const container = document.getElementById('root');

if (!container) {
    throw new Error('В index.html не найден <div id="root">');
}

createRoot(container).render(
    <StrictMode>
        <App />
    </StrictMode>
);
~~~

Затем проверьте типы:
~~~bash
npm run build      # в шаблоне react-ts уже включает tsc
~~~

### Шаг 2. Модели данных
`src/types.ts`:

~~~ts
export type Filter = 'all' | 'active' | 'done';

export interface Task {
    id: string;
    title: string;
    done: boolean;
}

export interface ApiTodo {
    userId: number;
    id: number;
    title: string;
    completed: boolean;
}

export type LoadStatus = 'idle' | 'loading' | 'error';
~~~

`src/data/tasks.ts` — с явным типом:

~~~ts
import type { Task } from '../types';

export const initialTasks: Task[] = [
    { id: '1', title: 'Понять, зачем нужен TypeScript', done: true },
    { id: '2', title: 'Типизировать props компонента', done: false },
    { id: '3', title: 'Разобраться с useState<Task[]>', done: false },
];
~~~

### Шаг 3. Хранилище с `null` в типе
`src/storage.ts`:

~~~ts
import type { Task } from './types';

const STORAGE_KEY = 'react-course-tasks-v1';

export function loadTasks(): Task[] | null {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;

        const parsed: unknown = JSON.parse(raw);
        if (!Array.isArray(parsed)) return null;

        return parsed as Task[];
    } catch (error) {
        console.warn('Не удалось прочитать задачи:', error);
        return null;
    }
}

export function saveTasks(tasks: Task[]): void {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
        console.warn('Не удалось сохранить задачи:', error);
    }
}
~~~

### Шаг 4. Props компонентов
Пример — `src/components/TaskItem.tsx`:

~~~tsx
import type { Task } from '../types';

interface TaskItemProps {
    task: Task;
    onToggle: (id: string) => void;
    onRemove: (id: string) => void;
}

function TaskItem({ task, onToggle, onRemove }: TaskItemProps) {
    return (
        <li className={task.done ? 'task done' : 'task'}>
            <label>
                <input
                    type="checkbox"
                    checked={task.done}
                    onChange={() => onToggle(task.id)}
                />
                <span>{task.title}</span>
            </label>
            <button className="delete" onClick={() => onRemove(task.id)}>✕</button>
        </li>
    );
}

export default TaskItem;
~~~

Аналогично опишите `TaskListProps` (`tasks: Task[]`), `FilterBarProps` (`filter: Filter; onChange: (filter: Filter) => void`).

### Шаг 5. Форма: события с типами
~~~tsx
import { useState, type ChangeEvent, type FormEvent } from 'react';

interface TaskFormProps {
    onAdd: (title: string) => void;
}

function TaskForm({ onAdd }: TaskFormProps) {
    const [title, setTitle] = useState<string>('');
    const [error, setError] = useState<string>('');

    function handleChange(event: ChangeEvent<HTMLInputElement>): void {
        setTitle(event.target.value);
        if (error) setError('');
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        const trimmed = title.trim();
        if (trimmed.length < 3) {
            setError('Хотя бы 3 символа');
            return;
        }
        onAdd(trimmed);
        setTitle('');
    }

    return (
        <form onSubmit={handleSubmit}>
            <input value={title} onChange={handleChange} placeholder="Что сделать?" />
            <button type="submit" disabled={title.trim().length < 3}>Добавить</button>
            {error && <p className="error">{error}</p>}
        </form>
    );
}

export default TaskForm;
~~~

### Шаг 6. `App.tsx` с `useState<T>`
~~~tsx
import { useEffect, useState } from 'react';
import { initialTasks } from './data/tasks';
import { loadTasks, saveTasks } from './storage';
import type { Filter, Task } from './types';

const [tasks, setTasks] = useState<Task[]>(() => loadTasks() ?? initialTasks);
const [filter, setFilter] = useState<Filter>('all');

useEffect(() => {
    saveTasks(tasks);
}, [tasks]);

function addTask(title: string): void {
    setTasks((prev) => [{ id: crypto.randomUUID(), title, done: false }, ...prev]);
}

function toggleTask(id: string): void {
    setTasks((prev) =>
        prev.map((task) => (task.id === id ? { ...task, done: !task.done } : task))
    );
}
~~~

### Шаг 7. Загрузка с сервера без `any`
~~~tsx
const data: unknown = await response.json();

if (!Array.isArray(data)) {
    throw new Error('неожиданный формат ответа');
}

const todos = data as ApiTodo[];
const imported: Task[] = todos.map((item) => ({
    id: `api-${item.id}`,
    title: item.title,
    done: item.completed,
}));
~~~

### Шаг 8. Эксперименты «сломай типы» (обязательно)
Вставьте по одной ошибке, запустите `npm run typecheck`, запишите текст сообщения, верните корректный код:

| Что сломать | Ожидаемая ошибка |
|---|---|
| `task.name` вместо `task.title` | `TS2339: Property 'name' does not exist on type 'Task'` |
| `<TaskList tasks="oops" ... />` | `TS2322: Type 'string' is not assignable to type 'Task[]'` |
| убрать `onRemove` из `<TaskList />` | `TS2741: Property 'onRemove' is missing ...` |
| `const f: Filter = 'completed'` | `TS2322: Type '"completed"' is not assignable to type '"all" \| "active" \| "done"'` |
| `onToggle(task)` вместо `onToggle(task.id)` | `TS2345` / `TS2322` про несовпадение `Task` и `string` |
| убрать проверку `if (!container)` в `main.tsx` | `TS2345: Argument of type 'HTMLElement \| null' ...` |

### Шаг 9. Дополнительно (закрепить материал)
1. **Свой generic-хук** `useLocalStorage<T>(key: string, initialValue: T)` — первый настоящий generic в курсе.
2. **`children`** — сделайте компонент `Card` с props `{ title: string; children: ReactNode }` и оберните в него список задач.
3. **Discriminated union** для загрузки: `type LoadResult = { status: 'loading' } | { status: 'error'; message: string } | { status: 'success'; tasks: Task[] }`. Обработайте через `switch` — TypeScript подскажет поля в каждой ветке.
4. **Type guard** `isApiTodo(value: unknown): value is ApiTodo` — замените `as ApiTodo[]` на честную проверку.
5. **Utility-типы**: `Partial<Task>` (для черновика редактирования), `Pick<Task, 'id' | 'title'>`, `Omit<Task, 'id'>`.
6. **`satisfies`**: `const FILTERS = [...] satisfies FilterOption[]` — проверка без потери конкретных типов.
7. **Уберите `any`** из проекта полностью: `grep -rn ": any" src` должен ничего не найти.

---

## Разбор кода (что происходит под капотом)

* **`interface TaskItemProps`** — контракт компонента. Ошибка в имени prop или его типе видна сразу в редакторе, а не в браузере через час.
* **`useState<Task[]>(() => loadTasks() ?? initialTasks)`** — generic задаёт тип элемента массива. Без него `[]` вывелся бы как `never[]`, и добавить задачу не получилось бы.
* **`loadTasks(): Task[] | null`** — тип возврата заставляет обработать `null` (`??` или проверку). Забыть невозможно: компилятор не даст.
* **`ChangeEvent<HTMLInputElement>`** — конкретный тип события. Именно поэтому `event.target.value` типизирован как `string`, а не «неизвестно что».
* **`unknown` вместо `any`** — единственный способ сохранить проверки при работе с внешними данными: сначала `Array.isArray`, потом приведение.
* **`as ApiTodo[]`** — это утверждение типа, а не проверка. В продакшене его заменяют схемой (`zod`) или своим type guard: `value is ApiTodo`.
* **`npm run build` = `tsc --noEmit && vite build`** — если типы сломаны, сборка не создастся; CI в этом репозитории тоже запускает `build` для каждого урока.
* **`.tsx` против `.ts`** — файлы с JSX-разметкой обязаны иметь `.tsx`; «чистая» логика (`types.ts`, `storage.ts`) живёт в `.ts`.

---

## Критерии готовности
- [ ] Все компоненты имеют типизированные props (отдельный `interface`).
- [ ] `useState` типизирован там, где тип не выводится (`Task[]`, `Filter`).
- [ ] Обработчики формы используют `FormEvent` и `ChangeEvent`, а не `Event`.
- [ ] Данные из сети приняты как `unknown`, проверены и смапплены в `Task[]`.
- [ ] В проекте нет `any` (и нет неявных `any` — `strict: true`).
- [ ] `npm run typecheck` (или `npm run build`) проходит без ошибок.
- [ ] Все шесть экспериментов из Шага 8 выполнены, тексты ошибок записаны.
- [ ] Приложение работает так же, как JS-версия: сохранение, фильтры, импорт.

---

## Ожидаемый результат
Вы научились писать React-код с типами: описывать модели, контракты компонентов, события и внешние данные. Теперь можно переходить к Next.js — там TypeScript используется по умолчанию, и код будет выглядеть знакомо.
