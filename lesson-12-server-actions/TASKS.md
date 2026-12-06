# Практическое задание к Уроку 12

## Цель работы
Сделать трекер задач с серверными мутациями: добавление через форму с серверной валидацией, отметка и удаление через Server Actions, оптимистичное обновление и работа без JavaScript.

> Готовое решение — в папке урока. Собирайте свою версию в отдельной папке (`my-lesson-12`).

## Что нужно сделать

### Шаг 1. Проект и «база данных»
~~~bash
npx create-next-app@latest my-lesson-12 --typescript --app --no-tailwind --no-src-dir
cd my-lesson-12
npm run dev
~~~

`app/lib/types.ts`:

~~~ts
export interface Task {
    id: string;
    title: string;
    done: boolean;
}
~~~

`app/lib/store.ts` — массив в памяти с замком `server-only`:

~~~ts
import 'server-only';
import type { Task } from './types';

let tasks: Task[] = [
    { id: '1', title: 'Понять, зачем нужны Server Actions', done: false },
    { id: '2', title: 'Сделать форму без fetch', done: false },
];

export function listTasks(): Task[] {
    return [...tasks];
}

export function addTask(title: string): void {
    tasks = [{ id: crypto.randomUUID(), title, done: false }, ...tasks];
}

export function toggleTask(id: string): void {
    tasks = tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task));
}

export function deleteTask(id: string): void {
    tasks = tasks.filter((task) => task.id !== id);
}
~~~

### Шаг 2. Серверные действия
`app/tasks/actions.ts`:

~~~ts
'use server';

import { revalidatePath } from 'next/cache';
import { addTask, deleteTask, toggleTask } from '../lib/store';

export interface FormState {
    error: string | null;
    ok: boolean;
}

export async function createTaskAction(
    _prev: FormState,
    formData: FormData
): Promise<FormState> {
    const raw = formData.get('title');
    const title = typeof raw === 'string' ? raw.trim() : '';

    if (title.length < 3) {
        return { error: 'Название должно содержать хотя бы 3 символа', ok: false };
    }

    await new Promise((r) => setTimeout(r, 600));   // чтобы увидеть pending (учебная задержка)

    addTask(title);
    revalidatePath('/tasks');
    revalidatePath('/tasks/optimistic');
    return { error: null, ok: true };
}

export async function toggleTaskAction(id: string): Promise<void> {
    toggleTask(id);
    revalidatePath('/tasks');
    revalidatePath('/tasks/optimistic');
}

export async function deleteTaskAction(id: string): Promise<void> {
    deleteTask(id);
    revalidatePath('/tasks');
    revalidatePath('/tasks/optimistic');
}

export async function addTaskAction(formData: FormData): Promise<void> {
    const raw = formData.get('title');
    const title = typeof raw === 'string' ? raw.trim() : '';
    if (title.length < 3) return;

    await new Promise((r) => setTimeout(r, 600));
    addTask(title);
    revalidatePath('/tasks');
    revalidatePath('/tasks/optimistic');
}
~~~

### Шаг 3. Страница со списком и формами
`app/tasks/page.tsx` (серверный компонент):

~~~tsx
import { listTasks } from '../lib/store';
import TaskForm from '../components/TaskForm';
import TaskItem from '../components/TaskItem';

export const dynamic = 'force-dynamic';    // читаем данные при каждом запросе

export default function TasksPage() {
    const tasks = listTasks();
    const activeCount = tasks.filter((t) => !t.done).length;

    return (
        <main>
            <h1>Задачи</h1>
            <p>Осталось {activeCount} из {tasks.length}</p>
            <TaskForm />
            <ul>
                {tasks.map((task) => <TaskItem key={task.id} task={task} />)}
            </ul>
        </main>
    );
}
~~~

`app/components/TaskItem.tsx` — серверный, две формы с `bind`:

~~~tsx
import { deleteTaskAction, toggleTaskAction } from '../tasks/actions';
import type { Task } from '../lib/types';

export default function TaskItem({ task }: { task: Task }) {
    const toggle = toggleTaskAction.bind(null, task.id);
    const remove = deleteTaskAction.bind(null, task.id);

    return (
        <li>
            <form action={toggle}>
                <button type="submit">{task.done ? '✓' : '○'}</button>
            </form>
            <span>{task.title}</span>
            <form action={remove}>
                <button type="submit">✕</button>
            </form>
        </li>
    );
}
~~~

### Шаг 4. Форма с `useActionState` и `useFormStatus`
`app/components/SubmitButton.tsx`:

~~~tsx
'use client';
import { useFormStatus } from 'react-dom';

export default function SubmitButton() {
    const { pending } = useFormStatus();
    return <button type="submit" disabled={pending}>{pending ? 'Добавляем…' : 'Добавить'}</button>;
}
~~~

`app/components/TaskForm.tsx`:

~~~tsx
'use client';

import { useActionState } from 'react';
import { createTaskAction, type FormState } from '../tasks/actions';
import SubmitButton from './SubmitButton';

const initialState: FormState = { error: null, ok: false };

export default function TaskForm() {
    const [state, formAction, isPending] = useActionState(createTaskAction, initialState);

    return (
        <form action={formAction}>
            <input name="title" placeholder="Что нужно сделать?" autoComplete="off" />
            <SubmitButton />
            {state.error && <p className="error">{state.error}</p>}
            <p>{isPending ? 'Отправляем…' : state.ok ? 'Добавлено' : 'Готово к вводу'}</p>
        </form>
    );
}
~~~

### Шаг 5. Оптимистичное добавление
`app/components/OptimisticBoard.tsx` (`'use client'`):

~~~tsx
const [tasks, addOptimisticTask] = useOptimistic<Task[], string>(
    initialTasks,
    (current, title) => [{ id: `temp-${Date.now()}`, title, done: false }, ...current]
);

async function action(formData: FormData) {
    const title = String(formData.get('title') ?? '').trim();
    if (title.length < 3) return;
    addOptimisticTask(title);       // мгновенно
    await addTaskAction(formData);  // затем сервер
}
~~~

Страница `app/tasks/optimistic/page.tsx` — серверная: `export const dynamic = 'force-dynamic'` и `<OptimisticBoard initialTasks={listTasks()} />`.

### Шаг 6. Проверка (обязательные сценарии)
1. Короткое название → ошибка **с сервера**, список не изменился.
2. Нормальное название → задача сверху, поле очищено, статус «Добавлено».
3. Кружок переключает задачу (`○` ↔ `✓`), счётчик обновляется.
4. `✕` удаляет задачу.
5. В Network — `POST /tasks` на каждое действие, никаких `fetch` в коде.
6. Оптимистичная страница: задача появляется раньше ответа сервера (сравните с задержкой 600 мс).
7. Данные общие: добавьте на `/tasks/optimistic`, откройте `/tasks`.

### Шаг 7. Работа без JavaScript (обязательный эксперимент)
1. Откройте `/tasks`, посмотрите исходный HTML (`Ctrl+U`): форма имеет `method="POST"` и скрытые поля `$ACTION_*`.
2. Отключите JS (DevTools → `Ctrl+Shift+P` → Disable JavaScript) и отправьте форму — задача добавится, страница перезагрузится.
3. Включите JS обратно: теперь добавление происходит без перезагрузки.

### Шаг 8. Дополнительно (закрепить материал)
1. **`error.tsx`.** Сделайте действие, которое бросает исключение (например, при слове «boom»), и добавьте `app/tasks/error.tsx` с кнопкой `reset()`.
2. **Удаление с подтверждением.** Вынесите кнопку в клиентский компонент с `onClick` + `confirm()`; объясните, почему тогда форма перестаёт работать без JS.
3. **Оптимистичное переключение.** Сделайте `useOptimistic` не только для добавления, но и для отметки «выполнено».
4. **`revalidateTag`.** Пометьте `fetch` тегом и обновляйте данные через `revalidateTag('tasks')`.
5. **Счётчик активных задач без пересчёта на сервере.** Сравните два подхода и объясните, почему пересчёт на сервере надёжнее.
6. **Сохранение в файл.** Замените массив на `fs.writeFileSync('/tmp/tasks.json', ...)` — данные переживут перезапуск. Обратите внимание: в production файловая система может быть только для чтения.
7. **Безопасность.** Добавьте в действие проверку «название не длиннее 80 символов» и убедитесь, что её нельзя обойти через подмену `formData` (например, отправив POST вручную).

---

## Разбор кода (что происходит под капотом)

* **`'use server'`** — директива, по которой Next создаёт серверный обработчик и выдаёт клиенту ссылку на него. Код функции в браузер не попадает.
* **`<form action={serverAction}>`** — React перехватывает отправку, отправляет `POST` с данными формы и идентификатором действия. Без JS браузер сделает то же самое нативно (поэтому и работает progressive enhancement).
* **`formData.get('title')`** — данные приходят на сервер как `FormData`; всё, что не `string` (файлы), нужно обрабатывать отдельно.
* **`revalidatePath('/tasks')`** — сбрасывает кэш маршрута, из-за этого Next пересобирает серверные компоненты и присылает обновлённое дерево.
* **`useActionState`** — хранит результат действия и передаёт его первым аргументом в следующий вызов; возвращает `formAction` и `isPending`.
* **`useFormStatus`** — читает состояние ближайшей формы; поэтому кнопка должна быть отдельным компонентом внутри `<form>`.
* **`bind(null, id)`** — «зашивает» аргумент в действие; Next передаёт его зашифрованным, но секретами там не пользуются.
* **`useOptimistic`** — держит «временную» копию состояния, пока действие выполняется; при ошибке React откатывается к серверным данным.

---

## Критерии готовности
- [ ] Действия объявлены в файле с `'use server'` и все `async`.
- [ ] Добавление идёт через форму с `useActionState`, ошибка валидации приходит с сервера.
- [ ] После изменения данных вызывается `revalidatePath`, список обновляется без перезагрузки.
- [ ] `pending`-состояние кнопки работает через `useFormStatus`.
- [ ] Переключение и удаление реализованы действиями с `bind`.
- [ ] `useOptimistic` показывает задачу до ответа сервера.
- [ ] Форма отправляется обычным `POST` и работает с отключённым JavaScript.
- [ ] В коде нет `fetch` к собственному API — только Server Actions.

---

## Ожидаемый результат
Вы умеете менять данные на сервере без ручного `fetch`: формы уходят в серверные действия, валидация и права проверяются на сервере, интерфейс обновляется автоматически, а `useOptimistic` делает работу мгновенной для пользователя. Это последний крупный механизм Next.js — дальше только стили, инструменты и проект.
