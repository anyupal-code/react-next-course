# Урок 12. Server Actions: изменение данных на сервере

## Цель урока
* Понять, что такое **Server Action** и чем он лучше «API + fetch из браузера».
* Научиться отправлять формы напрямую в серверную функцию (`<form action={...}>`).
* Освоить `revalidatePath`, `useActionState`, `useFormStatus` и `useOptimistic`.
* Убедиться, что формы работают даже без JavaScript, и понять правила безопасности.

## Что потребуется
* Node.js 20.9+ и npm.
* Проект урока: `cd lesson-12-server-actions && npm install && npm run dev`.
* DevTools → Network (увидим POST на текущий маршрут).

---

## Теория

### 1. Как было раньше и как теперь
До этого уроки меняли данные только на клиенте (`localStorage`). Чтобы сохранить на сервере, обычно делают так:

| Шаг | Классический подход (API + fetch) | Server Actions |
|---|---|---|
| Объявить обработчик | `app/api/tasks/route.ts` (POST) | функция с `'use server'` |
| Отправить данные | `fetch('/api/tasks', { method: 'POST', body: JSON.stringify(...) })` | `<form action={createTaskAction}>` |
| Забрать ответ | разобрать JSON, обновить состояние | Next сам перерисует серверные компоненты |
| Валидация | на сервере (и дублировать на клиенте) | только на сервере |
| Ошибка | вручную через `setError` | в `useActionState` |
| Без JavaScript | не работает | **работает** |

Server Action — это функция, которая **выполняется на сервере**, но вызывается из формы/компонента так, будто это обычный обработчик.

### 2. Как объявить действие
Директива `'use server'` в первой строке файла делает серверными действиями **все** экспорты файла:

~~~ts
// app/tasks/actions.ts
'use server';

import { revalidatePath } from 'next/cache';

export async function toggleTaskAction(id: string): Promise<void> {
    // ... меняем данные
    revalidatePath('/tasks');
}
~~~

Правила:
* действие **обязательно** `async`;
* в файле с `'use server'` нельзя экспортировать ничего, кроме серверных функций (константы и типы — нельзя);
* `'use server'` можно поставить и внутри отдельной функции, но так делают редко.

### 3. Форма без `fetch`
~~~tsx
// Серверный компонент — никакого 'use client'
export default function TaskItem({ task }) {
    const toggle = toggleTaskAction.bind(null, task.id);

    return (
        <form action={toggle}>
            <button type="submit">{task.done ? '✓' : '○'}</button>
        </form>
    );
}
~~~

Что происходит при клике:
1. Браузер отправляет **POST** на текущий URL (в Network видно `POST /tasks`).
2. Next находит действие по идентификатору и выполняет его в Node.js.
3. Действие меняет данные и вызывает `revalidatePath`.
4. Next пересобирает серверные компоненты и присылает обновлённое дерево — список на экране меняется.

`formData.get('title')` даёт значение поля с `name="title"`:

~~~ts
export async function addTaskAction(formData: FormData) {
    const raw = formData.get('title');
    const title = typeof raw === 'string' ? raw.trim() : '';
    ...
}
~~~

### 4. `revalidatePath`: почему страница обновилась
Серверные компоненты кэшируются. Чтобы данные «дошли» до интерфейса, нужно явно сказать Next, что кэш устарел:

~~~ts
revalidatePath('/tasks');            // конкретный маршрут
revalidatePath('/tasks', 'layout');  // маршрут и всё, что в нём
revalidateTag('tasks');              // по метке (fetch с next: { tags: ['tasks'] })
~~~

Забыли `revalidatePath` — данные в «базе» изменились, а на экране старый список (до перезагрузки).

### 5. `useActionState`: результат действия в форме
Клиентский компонент:

~~~tsx
'use client';

const [state, formAction, isPending] = useActionState(createTaskAction, initialState);

<form action={formAction}>
    <input name="title" />
    <button disabled={isPending}>Добавить</button>
    {state.error && <p>{state.error}</p>}
</form>
~~~

Действие получает **предыдущее состояние** первым аргументом:

~~~ts
export async function createTaskAction(prevState: FormState, formData: FormData): Promise<FormState> {
    const title = String(formData.get('title') ?? '').trim();

    if (title.length < 3) {
        return { error: 'Название должно содержать хотя бы 3 символа', ok: false };
    }

    addTask(title);
    revalidatePath('/tasks');
    return { error: null, ok: true };
}
~~~

Так работает **серверная валидация**: сообщение об ошибке приходит с сервера, клиент его только показывает. В уроке это видно: короткое название → «Название должно содержать хотя бы 3 символа», при этом список не меняется.

### 6. `useFormStatus`: состояние отправки
~~~tsx
'use client';
import { useFormStatus } from 'react-dom';

export default function SubmitButton() {
    const { pending } = useFormStatus();
    return <button disabled={pending}>{pending ? 'Добавляем…' : 'Добавить'}</button>;
}
~~~

Важно: хук читает состояние **ближайшей родительской** формы, поэтому его нельзя вызывать в том же компоненте, где объявлен `<form>`. Поэтому кнопка вынесена в отдельный компонент.

### 7. Передача аргументов: `bind`
`formData` не всегда удобен — например, нужно передать `id`. Два способа:

~~~tsx
// 1) bind: аргумент «зашивается» в действие
const remove = deleteTaskAction.bind(null, task.id);
<form action={remove}><button>✕</button></form>

// 2) скрытое поле
<form action={deleteTaskAction}>
    <input type="hidden" name="id" value={task.id} />
    <button>✕</button>
</form>
~~~

`bind` удобнее и безопаснее: данные не идут через DOM, но Next всё равно передаёт их в зашифрованном виде — **не передавайте так секреты**, лучше прочитать их на сервере.

### 8. `useOptimistic`: обновление до ответа сервера
~~~tsx
const [tasks, addOptimisticTask] = useOptimistic<Task[], string>(
    initialTasks,
    (current, title) => [{ id: `temp-${Date.now()}`, title, done: false, pending: true }, ...current]
);

async function action(formData: FormData) {
    addOptimisticTask(title);          // 1. сразу показываем
    await addTaskAction(formData);     // 2. ждём сервер
}
~~~

Пока сервер отвечает, пользователь уже видит результат. Если действие выбросит исключение, React **откатит** оптимистичное состояние и покажет ошибку.

В уроке сервер отвечает с задержкой 600 мс — видно, как задача появляется за ~120 мс с пометкой «отправляем…», а после ответа пометка исчезает.

### 9. Работа без JavaScript (progressive enhancement)
Форма в HTML выглядит так:

~~~html
<form class="task-form" action="" encType="multipart/form-data" method="POST">
    <input type="hidden" name="$ACTION_REF_11" />
    <input type="hidden" name="$ACTION_11:0" value="{...}" />
    <input type="hidden" name="$ACTION_KEY" value="..." />
    <input type="text" name="title" />
    <button type="submit">Добавить</button>
</form>
~~~

Next добавляет скрытые поля с идентификатором действия. Если JavaScript отключён, браузер отправит обычный POST — Next выполнит действие и вернёт готовую страницу.

Проверено в этом уроке: POST с этими полями (имитация браузера без JS) вернул `200` и добавил задачу — и она появилась на следующем GET.

### 10. Безопасность: правила, которые нельзя забывать
* **Server Action — это публичный эндпоинт.** Его можно вызвать, зная идентификатор, без вашего интерфейса. Поэтому валидация и **проверка прав** — на сервере, всегда.
* **Не доверяйте `formData`**: тип, длина, допустимые значения проверяются в действии.
* **Не кладите секреты в аргументы `bind`** — они уходят на клиент (пусть и зашифрованные).
* **Не возвращайте из действия лишние данные** (объекты из БД целиком) — возвращайте то, что нужно интерфейсу.
* **Авторизация** (урок 15): прежде чем менять данные, проверяйте пользователя через `cookies()`/сессию.

### 11. Ограничения учебного хранилища
В уроке данные лежат в массиве внутри процесса (`app/lib/store.ts`):

* сбрасываются при перезапуске dev-сервера;
* не подходят для production (несколько инстансов — несколько разных массивов);
* не переживают пересборку.

Для урока этого достаточно: цель — увидеть, как работают действия. Настоящая БД будет в итоговом проекте.

### 12. Структура урока
~~~
lesson-12-server-actions/
├── app/
│   ├── layout.tsx
│   ├── page.tsx                      ← / (объяснение)
│   ├── globals.css
│   ├── lib/
│   │   ├── types.ts                  ← общий тип Task (не серверный)
│   │   └── store.ts                  ← 'server-only' + массив в памяти
│   ├── tasks/
│   │   ├── actions.ts                ← 'use server': create / add / toggle / delete
│   │   ├── page.tsx                  ← /tasks (force-dynamic, список + формы)
│   │   └── optimistic/page.tsx       ← /tasks/optimistic
│   └── components/
│       ├── TaskForm.tsx              ← 'use client' + useActionState
│       ├── SubmitButton.tsx          ← 'use client' + useFormStatus
│       ├── TaskItem.tsx              ← серверный: формы с bind
│       └── OptimisticBoard.tsx       ← 'use client' + useOptimistic
├── next.config.ts
├── tsconfig.json
└── package.json
~~~

---

## Практика: запуск
~~~bash
cd lesson-12-server-actions
npm install
npm run dev
~~~

Сценарии:
1. `/tasks` — введите `ab` и отправьте: приходит **серверная** ошибка, список не меняется.
2. Введите нормальное название → задача появляется сверху, поле очищается, статус «Добавлено (подтверждено сервером)».
3. Нажмите кружок — задача переключается (`✓`), счётчик меняется.
4. Нажмите `✕` — задача удаляется.
5. В DevTools → Network: каждая кнопка отправляет `POST /tasks` (никакого `fetch` в коде нет).
6. `/tasks/optimistic` — добавьте задачу: она появляется через ~120 мс с пометкой «отправляем…», сервер отвечает через 600 мс.
7. Откройте `/tasks` после добавления на оптимистичной странице — данные общие.

---

## Типичные ошибки
| Ошибка / симптом | Причина | Решение |
|---|---|---|
| `Error: Server Actions must be async functions` | Действие не объявлено `async` | Добавить `async` |
| `Only async functions are allowed to be exported in a "use server" file` | В файле с `'use server'` экспортирована константа/тип | Оставить экспорт только действий |
| Форма ничего не делает | Забыли `action={...}` или передали обычную функцию | Server Action должна быть из `'use server'` файла |
| Данные изменились, но список старый | Нет `revalidatePath` | Вызвать `revalidatePath('/tasks')` после изменения |
| `useFormStatus` всегда `pending: false` | Хук вызван в компоненте с `<form>` | Вынести кнопку в дочерний компонент |
| `useOptimistic` не обновляет UI | Вызов вне transition/действия формы | Обновлять оптимистичное состояние внутри `action` |
| `TypeError: formData.get(...) is null` | У поля нет `name` | Добавить `name="title"` |
| Ошибка не показывается | Действие не возвращает состояние | Использовать `useActionState` и возвращать `{ error }` |
| Действие «как API» доступно всем | Нет проверки прав | Проверять сессию/роль на сервере |
| После перезапуска сервера данные пропали | In-memory хранилище | Это ожидаемо; в проекте будет БД |
| `POST` возвращает 500 при ошибке в действии | Необработанное исключение | Вернуть `{ error }` или добавить `error.tsx` |

---

## Чек-лист
- [ ] Понимаю, зачем `'use server'` и почему экспортируются только `async`-функции.
- [ ] Умею отправлять форму в действие и читать `formData`.
- [ ] Знаю, что без `revalidatePath` интерфейс не обновится.
- [ ] Умею возвращать ошибку из действия в `useActionState`.
- [ ] Умею показывать `pending` через `useFormStatus`.
- [ ] Умею передавать `id` через `bind`.
- [ ] Понимаю, как работает `useOptimistic` и когда происходит откат.
- [ ] Проверил, что форма отправляется обычным POST (работает без JS).
- [ ] Знаю, что действие — публичный эндпоинт, и валидирую данные на сервере.

---

## Что дальше
Модуль Next.js закончен. Дальше — **Tailwind CSS** (урок 13): переписываем интерфейс трекера на утилитарные классы. Затем инструменты (ESLint/Prettier/git), итоговый проект и деплой на Vercel.
