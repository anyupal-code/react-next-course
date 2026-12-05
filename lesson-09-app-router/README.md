# Урок 9. App Router: файловый роутинг и навигация

## Цель урока
* Понять, как в Next.js из структуры папок получаются маршруты.
* Научиться делать вложенные маршруты, вложенные `layout` и динамические сегменты `[id]`.
* Делать навигацию через `<Link>` (без перезагрузки) и программно через `useRouter`.
* Показать страницу 404 через `notFound()` и `not-found.tsx`.
* Понять, откуда в `params` берётся значение и почему его нужно **ждать** (`await params`).

## Что потребуется
* Node.js 20.9+ и npm.
* Проект урока: `cd lesson-09-app-router && npm install && npm run dev`.
* DevTools → Network (увидим, что при переходах нет полной загрузки документа).

---

## Теория

### 1. Роутинг «файлами» вместо конфигурации
В React-приложении на Vite маршруты описывают вручную:

~~~tsx
<Routes>
    <Route path="/" element={<Home />} />
    <Route path="/about" element={<About />} />
    <Route path="/tasks/:id" element={<Task />} />
</Routes>
~~~

В Next.js (App Router) маршрутов **не описывают** — их «рисуют» папки и файлы:

~~~
app/
├── page.tsx                → /
├── about/page.tsx          → /about
└── tasks/
    ├── page.tsx            → /tasks
    └── [id]/page.tsx       → /tasks/:id
~~~

Правило простое: **папка — сегмент URL, файл `page.tsx` — страница**.

### 2. Специальные файлы App Router
| Файл | Что делает |
|---|---|
| `page.tsx` | страница маршрута (обязателен `export default`) |
| `layout.tsx` | обёртка для страницы и всех вложенных маршрутов |
| `not-found.tsx` | что показать при 404 (и при `notFound()`) |
| `loading.tsx` | заглушка, пока грузится сегмент (Suspense) |
| `error.tsx` | граница ошибок для сегмента (клиентский) |
| `route.ts` | API-эндпоинт вместо страницы (Route Handler) |

Файлы, которые называются иначе (`counter.tsx`, `Card.tsx`), маршрутов **не создают** — это просто компоненты. Поэтому `app/components/NavLink.tsx` безопасен: страницы `/components` не появится.

### 3. Вложенные layout
`app/layout.tsx` — корневой layout: `html`, `body`, общая шапка. `app/tasks/layout.tsx` действует **только** на `/tasks` и всё внутри (`/tasks/1`, `/tasks/2`, ...).

~~~tsx
// app/tasks/layout.tsx
export default function TasksLayout({ children }: { children: React.ReactNode }) {
    return (
        <main className="page">
            <h1>Задачи</h1>
            {children}
        </main>
    );
}
~~~

Что это даёт: при переходе между `/tasks` и `/tasks/3` **layout не перерисовывается** — меняется только `children`. Так же ведёт себя корневой layout: шапка и подвал не мигают при навигации.

### 4. Динамические сегменты
Папка в квадратных скобках — переменная часть URL:

| Путь | Маршрут | Значение |
|---|---|---|
| `app/tasks/[id]/page.tsx` | `/tasks/3` | `id = "3"` |
| `app/blog/[slug]/page.tsx` | `/blog/hello` | `slug = "hello"` |
| `app/docs/[...path]/page.tsx` | `/docs/a/b` | `path = ["a", "b"]` (catch-all) |
| `app/docs/[[...path]]/page.tsx` | `/docs` и `/docs/a/b` | необязательный catch-all |

**Важно (Next.js 15+):** `params` — это **Promise**, его нужно ждать:

~~~tsx
interface TaskPageProps {
    params: Promise<{ id: string }>;
}

export default async function TaskPage({ params }: TaskPageProps) {
    const { id } = await params;          // ← обязательно await
    ...
}
~~~

До Next 15 `params` был обычным объектом, поэтому в старых статьях и видео `await` нет. Без него `id` будет `undefined` (или ошибка типов).

`params` — всегда **строка**: `/tasks/3` даёт `"3"`, а не `3`. Если нужен номер — `Number(id)`.

### 5. `notFound()` и файл `not-found.tsx`
~~~tsx
import { notFound } from 'next/navigation';

const task = getTaskById(id);
if (!task) {
    notFound();          // прерывает рендер и показывает ближайший not-found.tsx
}
~~~

`notFound()` **выбрасывает исключение**, поэтому после него код не выполняется, а сервер отдаёт статус **404** (в уроке это видно в Network). Файл `not-found.tsx` ищется вверх по дереву: ближайший к текущему сегменту.

### 6. `generateStaticParams`: какие страницы собрать заранее
~~~tsx
export function generateStaticParams() {
    return tasks.map((task) => ({ id: task.id }));
}
~~~

Без этой функции страница `/tasks/[id]` рендерилась бы по запросу. С ней Next на этапе сборки генерирует конкретные `/tasks/1`, `/tasks/2`, … — в выводе `build` они помечены `● (SSG)`.

### 7. `generateMetadata`: заголовок зависит от данных
~~~tsx
export async function generateMetadata({ params }: TaskPageProps): Promise<Metadata> {
    const { id } = await params;
    const task = getTaskById(id);
    return { title: task ? task.title : 'Задача не найдена' };
}
~~~

В корневом layout задан шаблон `title: { template: '%s — Урок 9. App Router' }`, поэтому в браузере получится «Добавить динамический маршрут — Урок 9. App Router».

### 8. Навигация: `Link` и `<a>`
~~~tsx
import Link from 'next/link';

<Link href="/tasks">Задачи</Link>            // ✅ клиентский переход
<a href="/tasks">Задачи</a>                  // ❌ полная перезагрузка страницы
~~~

`Link` делает три вещи: перехватывает клик, подгружает нужный сегмент **заранее** (prefetch) и меняет URL без перезагрузки документа — состояние приложения сохраняется.

Когда `<a>` уместен: внешние сайты, `target="_blank"`, скачивание файлов (`download`), ссылки на почту/телефон.

### 9. Программная навигация: `useRouter`
~~~tsx
'use client';

import { useRouter } from 'next/navigation';

const router = useRouter();

router.push('/tasks/3');      // перейти (добавит запись в историю)
router.replace('/tasks/3');   // перейти без записи в историю
router.back();                // назад
router.refresh();             // перезапросить серверные данные текущей страницы
~~~

`useRouter`, `usePathname`, `useSearchParams` работают **только в клиентских компонентах** (`'use client'`). В серверном компоненте для редиректа используют `redirect()` из `next/navigation`.

### 10. Как читать вывод `npm run build`
~~~
Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /about
├ ○ /tasks
└   /tasks/[id]
  ├ ● /tasks/1
  ├ ● /tasks/2
  ├ ● /tasks/3
  └ ● [+2 more paths]

○  (Static)  prerendered as static content
●  (SSG)     prerendered as static HTML (uses generateStaticParams)
~~~

* `○ (Static)` — HTML собран на этапе сборки.
* `● (SSG)` — собраны конкретные страницы динамического маршрута (по `generateStaticParams`).
* `ƒ (Dynamic)` — рендерится на каждый запрос (появится в уроке 11).

Этот вывод удобно использовать как карту проекта: сразу видно, какие маршруты есть.

### 11. Структура урока
~~~
lesson-09-app-router/
├── app/
│   ├── layout.tsx              ← корневой layout: шапка с nav + подвал
│   ├── page.tsx                ← /
│   ├── not-found.tsx           ← 404
│   ├── globals.css
│   ├── about/page.tsx          ← /about (статическая страница)
│   ├── components/
│   │   ├── NavLink.tsx         ← 'use client' + usePathname (подсветка активного)
│   │   └── RandomTaskButton.tsx← 'use client' + useRouter (программный переход)
│   ├── data/tasks.ts           ← «база данных» урока (массив задач)
│   └── tasks/
│       ├── layout.tsx          ← layout только для раздела
│       ├── page.tsx            ← /tasks
│       └── [id]/page.tsx       ← /tasks/[id] + generateStaticParams + generateMetadata
├── next.config.ts
├── tsconfig.json
└── package.json
~~~

---

## Практика: запуск
~~~bash
cd lesson-09-app-router
npm install
npm run dev
~~~

Откройте `http://localhost:3000` и пройдите сценарии:
1. Клик по «Список задач» — переход мгновенный, в Network **нет** нового запроса документа (только данные RSC).
2. Подсветка активного пункта меню меняется (`usePathname`).
3. Клик по задаче → `/tasks/3`, при этом заголовок раздела «Задачи» остаётся — это вложенный layout.
4. Откройте `/tasks/999` → страница 404 и **статус 404** в Network.
5. Кнопка «Открыть случайную задачу» → `useRouter().push()` переводит на случайный `/tasks/N`.
6. Кнопка «Назад» в браузере возвращает на главную без перезагрузки.
7. В dev-режиме меняйте задачи в `app/data/tasks.ts` — страницы обновляются сами.

---

## Типичные ошибки
| Ошибка / симптом | Причина | Решение |
|---|---|---|
| `id` равен `undefined` на странице `[id]` | В Next 15+ `params` — Promise, его не дождались | `const { id } = await params;` и `async` у компонента |
| `Page ... does not have a default export` | В `page.tsx` нет `export default` | Экспортировать компонент по умолчанию |
| Обращение к `/components` открывает пустую страницу 404 | В `app/components/` **есть** `page.tsx` — он создаёт маршрут | Переименовать файл или папку (например, `_components`) |
| `useRouter() only works in a Client Component` | Хук в серверном компоненте | `'use client'` в первой строке файла |
| Клик по ссылке перезагружает всю страницу | Использован `<a href>` вместо `<Link>` | Импортировать `Link` из `next/link` |
| `Event handlers cannot be passed to Client Component props` | Функция-обработчик передана в серверный компонент | Вынести интерактив в клиентский компонент |
| 404 не показывается, а страница падает | `notFound()` вызван внутри `try/catch` и ошибка перехвачена | Не оборачивать `notFound()` в `try/catch` |
| `generateStaticParams` не работает | Функция не экспортирована или возвращает не массив | `export function generateStaticParams()` и возврат `[{ id: '1' }]` |
| Заголовок вкладки одинаковый на всех страницах | Не экспортирован `metadata` / `generateMetadata` | Добавить `export const metadata` или `generateMetadata` |
| Маршрут `/tasks/new` открывает `[id]` | Статический сегмент должен существовать отдельно | Создать `app/tasks/new/page.tsx` — он имеет приоритет над `[id]` |
| `async` компонент с `'use client'` | Клиентские компоненты не могут быть `async` | Загружать данные на сервере (урок 11) или в `useEffect` |
| После правки файла 404 «залипла» | Кэш dev-сервера | `Ctrl+C` → `npm run dev`; при необходимости `rm -rf .next` |

---

## Чек-лист
- [ ] Понимаю, что папка в `app/` = сегмент URL, а `page.tsx` = страница.
- [ ] Умею делать вложенный layout и знаю, что он не перерисовывается при навигации.
- [ ] Умею делать динамический сегмент `[id]` и знаю, что `params` нужно `await`.
- [ ] Умею вызывать `notFound()` и делать `not-found.tsx`.
- [ ] Умею `generateStaticParams` и понимаю `● (SSG)` в выводе build.
- [ ] Умею `generateMetadata` для заголовка, зависящего от данных.
- [ ] Знаю разницу между `<Link>` и `<a>`, умею `useRouter().push()`.
- [ ] Понимаю, почему `usePathname`/`useRouter` требуют `'use client'`.

---

## Что дальше
Урок 10 — **серверные компоненты (RSC)**: чем они отличаются от клиентских, что можно и нельзя в каждом, как передавать данные между ними, почему серверные компоненты не попадают в JS-бандл браузера.
