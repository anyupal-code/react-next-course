# Урок 7. TypeScript в React

## Цель урока
* Понять, зачем в React-проектах TypeScript и что он реально проверяет.
* Научиться типизировать **props**, **состояние** и **события**.
* Аккуратно работать с данными, приходящими с сервера (`unknown`, проверки, `as`).
* Перевести трекер задач с JS на TS — это последний урок перед Next.js, где TypeScript используется по умолчанию.

## Что потребуется
* Node.js LTS и npm.
* Vite-проект урока: `cd lesson-07-typescript && npm install && npm run dev`.
* Редактор с поддержкой TS (VS Code / WebStorm) — половина пользы от TypeScript видна именно в редакторе.

---

## Теория

### 1. Зачем нужен TypeScript
JavaScript узнаёт об ошибке в момент выполнения: пользователь открыл страницу, нажал кнопку — и только тогда в консоли появляется `undefined is not a function`. TypeScript сообщает о таких ошибках **до запуска**, прямо в редакторе.

Три вещи, за которые его любят:

| Что даёт | Пример |
|---|---|
| Ловит опечатки и несовпадения | `task.name` вместо `task.title` — подчёркнуто красным ещё до запуска |
| Подсказки (IntelliSense) | набираете `task.` — редактор предлагает `id`, `title`, `done` |
| Безопасный рефакторинг | переименовали поле в `Task` — компилятор показал все 12 мест, которые нужно поправить |

### 2. Как это работает под капотом
**Браузер TypeScript не понимает.** Типы существуют только на этапе разработки:

1. Vite (esbuild) **вырезает** все типы и превращает `.tsx` в обычный JavaScript.
2. Отдельная команда `tsc --noEmit` **проверяет** типы и ничего не собирает (`--noEmit` — не создавать файлы).

Поэтому в `package.json` две команды:

~~~bash
npm run typecheck   # только проверка типов
npm run build       # tsc --noEmit && vite build  — сборка не пройдёт, пока есть ошибки типов
~~~

Два следствия, которые важно понять:
* В рантайме типов **нет**: они не защищают от «плохих» данных, пришедших из сети. Проверять данные всё равно нужно руками (см. п. 9).
* Ошибка типов не «сломает сайт» — она просто не даст собрать проект.

### 3. Базовые типы
~~~ts
let title: string = 'Купить хлеб';
let count: number = 0;
let done: boolean = false;
let tags: string[] = ['дом', 'срочно'];       // или Array<string>
let user: { name: string; age?: number } = { name: 'Иван' }; // age — необязательное

function greet(name: string): string {        // тип возвращаемого значения
    return `Привет, ${name}`;
}

function log(message: string): void {          // ничего не возвращает
    console.log(message);
}
~~~

| Тип | Смысл |
|---|---|
| `string`, `number`, `boolean` | примитивы |
| `T[]`, `Array<T>` | массив |
| `T \| null` | значение или `null` (обязательно проверять) |
| `?:` | необязательное свойство/параметр |
| `'all' \| 'active' \| 'done'` | union из конкретных значений (литералы) |
| `void` | функция ничего не возвращает |
| `unknown` | «не знаю что» — заставляют проверить перед использованием |
| `any` | «отключи проверки» — **избегать** |

> `unknown` и `any` отличаются принципиально: `any` разрешает всё, `unknown` требует сначала убедиться в типе. Поэтому «данные из сети» правильно принимать как `unknown`.

### 4. `type` или `interface`?
Оба описывают форму объекта. Практическое правило:

| Когда | Что использовать |
|---|---|
| Описание объекта (props, задача, ответ API) | `interface` |
| Union, кортеж, псевдоним для примитива | `type` |

~~~ts
export interface Task {
    id: string;
    title: string;
    done: boolean;
}

export type Filter = 'all' | 'active' | 'done';
export type LoadStatus = 'idle' | 'loading' | 'error';
~~~

`interface` можно расширять (`extends`) и объединять при повторном объявлении; `type` — нет, зато умеет union и вычисляемые типы. В нашем проекте: `interface` для структуры данных, `type` для наборов допустимых строк.

### 5. Типизация props
~~~tsx
interface TaskItemProps {
    task: Task;
    onToggle: (id: string) => void;
    onRemove: (id: string) => void;
}

function TaskItem({ task, onToggle, onRemove }: TaskItemProps) {
    return <li>{task.title}</li>;
}
~~~

Что здесь важно:
* `onToggle: (id: string) => void` — «функция, принимающая строку и ничего не возвращающая». Если передать функцию с другим набором аргументов, компилятор возразит.
* Аннотация ставится на **параметр функции**, а не на сам компонент: `function TaskItem({...}: TaskItemProps)`.
* Необязательные props и значения по умолчанию:

~~~tsx
interface BadgeProps {
    text: string;
    tone?: 'normal' | 'danger';   // ? — можно не передавать
}

function Badge({ text, tone = 'normal' }: BadgeProps) { /* ... */ }
~~~

* Дочерние элементы (`children`) типизируются как `React.ReactNode`:

~~~tsx
import type { ReactNode } from 'react';

interface CardProps {
    children: ReactNode;
    title: string;
}
~~~

### 6. `useState` с типами
~~~tsx
const [title, setTitle] = useState('');                    // string — выведен из ''
const [count, setCount] = useState<number>(0);             // явно
const [filter, setFilter] = useState<Filter>('all');       // union из трёх строк
const [tasks, setTasks] = useState<Task[]>([]);            // массив задач
const [active, setActive] = useState<Task | null>(null);   // задача или ничего
~~~

* Если `useState` получает `null`, тип будет `null` — поэтому нужен generic: `useState<Task | null>(null)`.
* Для массива: `useState<Task[]>([])` — иначе TypeScript решит, что нужен «массив ничего» (`never[]`).
* Обновление состояния не меняется: `setTasks([...tasks, newTask])`. TypeScript проверит, что новый массив — действительно `Task[]`.

### 7. События
`event` в React-обработчике тоже имеет тип. Частые:

| Обработчик | Тип события |
|---|---|
| `onChange` у `<input>` | `ChangeEvent<HTMLInputElement>` |
| `onSubmit` у `<form>` | `FormEvent<HTMLFormElement>` |
| `onClick` у `<button>` | `MouseEvent<HTMLButtonElement>` |
| `onKeyDown` | `KeyboardEvent<HTMLInputElement>` |

~~~tsx
import { useState, type ChangeEvent, type FormEvent } from 'react';

function TaskForm({ onAdd }: { onAdd: (title: string) => void }) {
    const [title, setTitle] = useState('');

    function handleChange(event: ChangeEvent<HTMLInputElement>): void {
        setTitle(event.target.value);   // TypeScript знает: тут строка
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        onAdd(title);
    }

    return (
        <form onSubmit={handleSubmit}>
            <input value={title} onChange={handleChange} />
            <button type="submit">Добавить</button>
        </form>
    );
}
~~~

Важно: если аннотировать событие как обычный `Event`, у `event.target.value` типа не будет (`EventTarget` не имеет `value`). Поэтому берём конкретный `ChangeEvent<HTMLInputElement>`.

> Не хотите помнить имена типов — просто напишите обработчик без аннотации: TypeScript выведет тип сам. Аннотация нужна, когда обработчик объявлен отдельной функцией.

### 8. Строгий режим и `null`
В `tsconfig.json` включён `"strict": true`. Это значит, что «возможен `null`» — это ошибка, пока вы не проверите. Живой пример из урока — `main.tsx`:

~~~tsx
const container = document.getElementById('root');  // HTMLElement | null

if (!container) {
    throw new Error('В index.html не найден <div id="root">');
}

createRoot(container).render(<App />);   // здесь container уже точно HTMLElement
~~~

Без проверки компилятор скажет: `Argument of type 'HTMLElement | null' is not assignable to parameter of type 'Element | DocumentFragment'`.

### 9. Данные с сервера: `unknown` вместо `any`
`response.json()` возвращает `any` — то есть проверки отключаются. Правильный подход:

~~~ts
const data: unknown = await response.json();

if (!Array.isArray(data)) {
    throw new Error('неожиданный формат ответа');
}

const todos = data as ApiTodo[];   // «я проверил, поверьте»
~~~

* `unknown` запрещает обращаться к полям, пока не проверите.
* `Array.isArray` — минимальная проверка формы ответа.
* `as ApiTodo[]` — **обещание**, а не проверка: если сервер отдаст `{ title: 42 }`, TS не заметит. В реальных проектах для этого используют схемы валидации (`zod`) или ручные type guards:

~~~ts
function isApiTodo(value: unknown): value is ApiTodo {
    if (typeof value !== 'object' || value === null) return false;
    const todo = value as Record<string, unknown>;
    return typeof todo.id === 'number' && typeof todo.title === 'string';
}
~~~

И дальше — **маппинг** внешней модели в свою:

~~~ts
const imported: Task[] = todos.map((item) => ({
    id: `api-${item.id}`,
    title: item.title,
    done: item.completed,
}));
~~~

Приложение не должно зависеть от формы ответа API: `completed` → `done`, `number` → `string` — всё преобразование в одном месте.

### 10. Что в `tsconfig.json`
~~~json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noEmit": true
  },
  "include": ["src"]
}
~~~

| Опция | Зачем |
|---|---|
| `jsx: "react-jsx"` | современный JSX-транспилятор (не нужно `import React` в каждом файле) |
| `moduleResolution: "bundler"` | импорты без расширений: `./components/TaskList` |
| `strict: true` | `strictNullChecks`, `noImplicitAny` и другие проверки — включены |
| `noUnusedLocals` / `noUnusedParameters` | неиспользуемая переменная — ошибка, а не «мелочь» |
| `noEmit: true` | tsc только проверяет, сборкой занимается Vite |
| `include: ["src"]` | проверяем только исходники |

### 11. Структура проекта урока
~~~
lesson-07-typescript/
├── index.html
├── package.json          ← build = tsc --noEmit && vite build
├── tsconfig.json         ← настройки TypeScript
├── vite.config.js
└── src/
    ├── main.tsx          ← проверка container на null
    ├── App.tsx           ← useState<Task[]>, useState<Filter>
    ├── types.ts          ← Task, ApiTodo, Filter, LoadStatus
    ├── storage.ts        ← loadTasks(): Task[] | null
    ├── data/tasks.ts     ← initialTasks: Task[]
    ├── components/
    │   ├── TaskForm.tsx      ← FormEvent / ChangeEvent
    │   ├── FilterBar.tsx     ← FilterOption[]
    │   ├── TaskList.tsx      ← TaskListProps
    │   ├── TaskItem.tsx      ← TaskItemProps
    │   └── ImportPanel.tsx   ← unknown → ApiTodo[] → Task[]
    └── styles.css
~~~

Обратите внимание: у файлов расширение `.tsx` (TS + JSX). Файлы без разметки — `.ts` (`types.ts`, `storage.ts`).

---

## Практика: запуск
~~~bash
cd lesson-07-typescript
npm install
npm run dev
~~~

> ⚠️ Запуск только через `npm run dev`. Если открыть `index.html` напрямую (или через предпросмотр IDE), в консоли будет `404` на `src/main.tsx`, а на экране — подсказка вместо приложения.

Что проверить:
1. Приложение работает так же, как урок 6: задачи, фильтры, сохранение в `localStorage`, импорт с сервера.
2. `npm run typecheck` — без вывода и с кодом 0 (значит ошибок нет).
3. Наведите мышку на `task` в `TaskItem.tsx` — редактор покажет `Task`. На `onAdd` — `(title: string) => void`.
4. Попробуйте напечатать `task.` — подсказка предложит только `id`, `title`, `done`.
5. Удалите `onRemove` из `<TaskList ... />` в `App.tsx` — `npm run typecheck` упадёт с `Property 'onRemove' is missing`.

---

## Типичные ошибки (с реальными текстами компилятора)
| Ошибка | Причина | Решение |
|---|---|---|
| `TS2339: Property 'name' does not exist on type 'Task'` | Обращение к несуществующему полю | Использовать существующее (`task.title`) или добавить поле в `interface` |
| `TS2322: Type 'string' is not assignable to type 'Task[]'` | В props/state передан не тот тип | Передать массив задач |
| `TS2741: Property 'onRemove' is missing ... but required in type 'TaskListProps'` | Забыли обязательный prop | Передать `onRemove` или сделать его необязательным (`onRemove?: ...`) |
| `TS2322: Type '"completed"' is not assignable to type '"active" \| "all" \| "done"'` | Значение вне union | Использовать допустимое значение; подсказка редактора покажет варианты |
| `TS2345: Argument of type 'HTMLElement \| null' is not assignable to parameter of type 'Element'` | `getElementById` может вернуть `null` | Проверить на `null` (`if (!container) throw ...`) |
| `TS2339: Property 'value' does not exist on type 'EventTarget'` | Событие аннотировано как `Event` | `ChangeEvent<HTMLInputElement>` |
| `TS7006: Parameter 'event' implicitly has an 'any' type` | Нет аннотации и тип не выводится | Аннотировать параметр или использовать inline-обработчик |
| `TS2322: Type 'Task' is not assignable to type 'string'` | В `onToggle` передали задачу, а не `id` | `onToggle(task.id)` |
| `TS2307: Cannot find module './App'` | Опечатка в пути / файл вне `src` | Проверить путь, `include` в `tsconfig.json` |
| `TS2739: Type ... is missing the following properties` | Не хватает полей объекта | Добавить поля или сделать их необязательными |
| `Parameter 'props' implicitly has an 'any' type` | Не описаны props компонента | `interface Props` + аннотация параметра |
| Сборка падает, а `npm run dev` работает | В Vite dev-режиме типы не проверяются | Перед коммитом запускать `npm run typecheck` (в CI это делает `build`) |

---

## Чек-лист
- [ ] Понимаю, что типы существуют только при разработке и стираются при сборке.
- [ ] Умею описывать объект через `interface` и набор значений через `type` + union.
- [ ] Типизирую props компонента и колбэки (`(id: string) => void`).
- [ ] Использую `useState<T>` там, где тип не выводится (`Task[]`, `Task | null`, union).
- [ ] Знаю типы событий `ChangeEvent`, `FormEvent` и почему не `Event`.
- [ ] Понимаю `strict` и проверку на `null`.
- [ ] Данные из сети принимаю как `unknown`, проверяю и мапплю в свою модель.
- [ ] Знаю про `npm run typecheck` и что `build` проверяет типы.

---

## Что дальше
Модуль 2 закончен — React-ядро пройдено. Дальше **Next.js**: зачем он нужен, чем отличается от «чистого» React, установка `create-next-app`, файловый роутинг и серверные компоненты. Все примеры там будут на TypeScript, так что этот урок — обязательная база.
