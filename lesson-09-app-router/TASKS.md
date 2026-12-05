# Практическое задание к Уроку 9

## Цель работы
Собрать приложение с файловым роутингом: вложенные маршруты, вложенный `layout`, динамический сегмент `[id]`, страница 404, навигация через `Link` и `useRouter`.

> Готовое решение — в папке урока. Собирайте свою версию в отдельной папке (`my-lesson-09`), готовый код открывайте для сверки.

## Что нужно сделать

### Шаг 1. Проект
~~~bash
npx create-next-app@latest my-lesson-09 --typescript --app --no-tailwind --no-src-dir
cd my-lesson-09
npm run dev
~~~

Удалите демо-разметку из `app/page.tsx`, оставьте пустой компонент. Стили будем писать в `app/globals.css`.

### Шаг 2. Данные
`app/data/tasks.ts`:

~~~ts
export interface Task {
    id: string;
    title: string;
    done: boolean;
    description: string;
}

export const tasks: Task[] = [
    { id: '1', title: 'Разобраться с App Router', done: true, description: '...' },
    { id: '2', title: 'Сделать навигацию через Link', done: true, description: '...' },
    { id: '3', title: 'Добавить динамический маршрут', done: false, description: '...' },
];

export function getTaskById(id: string): Task | undefined {
    return tasks.find((task) => task.id === id);
}
~~~

### Шаг 3. Корневой layout с навигацией
`app/layout.tsx` — обязательны `html` и `body`:

~~~tsx
import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
    title: { default: 'Трекер задач', template: '%s — Трекер задач' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="ru">
            <body>
                <header>
                    <Link href="/">Трекер задач</Link>
                    <nav>
                        <Link href="/">Главная</Link>
                        <Link href="/tasks">Задачи</Link>
                        <Link href="/about">О курсе</Link>
                    </nav>
                </header>
                {children}
            </body>
        </html>
    );
}
~~~

### Шаг 4. Статические страницы
* `app/page.tsx` — главная с объяснением и ссылками на разделы.
* `app/about/page.tsx` — статическая страница с `export const metadata = { title: 'О курсе' }`.

Проверьте: `/` и `/about` работают, в `<title>` подставляется шаблон.

### Шаг 5. Вложенный layout и список задач
`app/tasks/layout.tsx` — заголовок раздела, который должен сохраняться при переходах:

~~~tsx
export default function TasksLayout({ children }: { children: React.ReactNode }) {
    return (
        <main>
            <h1>Задачи</h1>
            {children}
        </main>
    );
}
~~~

`app/tasks/page.tsx` — список со ссылками:

~~~tsx
import Link from 'next/link';
import { tasks } from '../data/tasks';

export default function TasksPage() {
    return (
        <ul>
            {tasks.map((task) => (
                <li key={task.id}>
                    <Link href={`/tasks/${task.id}`}>{task.title}</Link>
                </li>
            ))}
        </ul>
    );
}
~~~

### Шаг 6. Динамический маршрут
`app/tasks/[id]/page.tsx`:

~~~tsx
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTaskById, tasks } from '../../data/tasks';

interface TaskPageProps {
    params: Promise<{ id: string }>;
}

export function generateStaticParams() {
    return tasks.map((task) => ({ id: task.id }));
}

export async function generateMetadata({ params }: TaskPageProps): Promise<Metadata> {
    const { id } = await params;
    const task = getTaskById(id);
    return { title: task ? task.title : 'Задача не найдена' };
}

export default async function TaskPage({ params }: TaskPageProps) {
    const { id } = await params;         // ← без await будет undefined
    const task = getTaskById(id);

    if (!task) notFound();

    return (
        <article>
            <h2>{task.title}</h2>
            <p>{task.done ? 'выполнено' : 'активно'}</p>
            <p>{task.description}</p>
            <p>id из сегмента: {id}</p>
        </article>
    );
}
~~~

Проверьте: `/tasks/3` открывается, `/tasks/999` показывает 404. Затем **уберите `await`** и посмотрите, что произойдёт (ошибка или `undefined`) — верните обратно.

### Шаг 7. Страница 404
`app/not-found.tsx` — текст и пара ссылок назад на `/` и `/tasks`.

### Шаг 8. Активный пункт меню и программный переход
`app/components/NavLink.tsx` (`'use client'`):

~~~tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
    const pathname = usePathname();
    const isActive = pathname === href || pathname.startsWith(`${href}/`);
    return <Link href={href} className={isActive ? 'active' : undefined}>{children}</Link>;
}
~~~

> Для ссылки на `/` добавьте пропс `exact`, иначе «Главная» будет подсвечиваться на всех страницах (потому что любой путь начинается с `/`).

`app/components/RandomTaskButton.tsx` (`'use client'`, `useRouter`):

~~~tsx
'use client';

import { useRouter } from 'next/navigation';
import { tasks } from '../data/tasks';

export default function RandomTaskButton() {
    const router = useRouter();
    return (
        <button onClick={() => router.push(`/tasks/${tasks[Math.floor(Math.random() * tasks.length)].id}`)}>
            Открыть случайную задачу
        </button>
    );
}
~~~

### Шаг 9. Проверка (обязательные сценарии)
1. Переходы между главной, `/tasks` и `/about` — **без** перезагрузки документа (Network).
2. Активный пункт меню подсвечивается и меняется при переходе.
3. Заголовок раздела «Задачи» виден и на списке, и на `/tasks/3` — это вложенный layout.
4. `/tasks/999` → 404 и статус 404 в Network.
5. Кнопка «случайная задача» переводит на `/tasks/N`.
6. Кнопка «Назад» браузера возвращает без перезагрузки.
7. `npm run build` — в выводе маршруты `○ /`, `○ /about`, `○ /tasks`, `● /tasks/1…`.
8. `npm run start` — всё работает так же, без dev-режима.

### Шаг 10. Дополнительно (закрепить материал)
1. **Статический маршрут против динамического.** Создайте `app/tasks/new/page.tsx` и убедитесь, что `/tasks/new` открывает его, а не `[id]` со значением `new`. Объясните приоритет.
2. **`loading.tsx`.** Добавьте `app/tasks/[id]/loading.tsx` и искусственную задержку (`await new Promise(r => setTimeout(r, 1500))`) — увидите заглушку. В уроке 11 это станет нормой.
3. **`not-found.tsx` внутри раздела.** Сделайте `app/tasks/not-found.tsx` с другим текстом и проверьте, какой файл показывается для `/tasks/999` и для `/no-such-page`.
4. **Catch-all.** Создайте `app/docs/[...path]/page.tsx`, выведите массив `path` и откройте `/docs/a/b/c`.
5. **Breadcrumbs.** На странице задачи покажите «Задачи / Задача №3» ссылками.
6. **Хлебные крошки через `usePathname`.** Сделайте клиентский компонент, который разбивает путь по `/` и рисует ссылки на все уровни.
7. **`redirect()`.** В `app/tasks/[id]/page.tsx` для `id === '1'` верните `redirect('/tasks/2')` — ознакомьтесь с редиректом из серверного компонента.

---

## Разбор кода (что происходит под капотом)

* **Структура папок = маршруты.** Next на этапе сборки обходит `app/` и составляет таблицу маршрутов (её видно в выводе `build`). Никакого роутера в коде нет.
* **`layout.tsx`** — общий React-компонент, который оборачивает `children`. При переходе внутри раздела Next переиспользует layout и отправляет только данные изменившегося сегмента — поэтому шапка не мигает и состояние компонентов сохраняется.
* **`[id]`** — динамический сегмент. Next передаёт значение в `params`. В 15+ это `Promise`, отсюда `await params`; тип — всегда `string`.
* **`generateStaticParams`** — список значений, для которых страница собирается заранее (SSG). Так `/tasks/1…5` попадают в HTML на этапе сборки и открываются мгновенно.
* **`generateMetadata`** — динамические `<title>`/`<meta>` для страницы с параметром. Важно для SEO и вкладок браузера.
* **`notFound()`** — исключение, которое Next превращает в рендер ближайшего `not-found.tsx` со статусом 404.
* **`<Link>`** — клиентский компонент: перехватывает клик, делает prefetch и обновляет URL через History API. Поэтому `window`-переменные и состояние React переживают переходы.
* **`usePathname` / `useRouter`** — читают текущий URL и управляют навигацией, но только в браузере → требуют `'use client'`.

---

## Критерии готовности
- [ ] Маршруты `/`, `/about`, `/tasks`, `/tasks/[id]` работают и соответствуют структуре папок.
- [ ] Есть вложенный `app/tasks/layout.tsx`, его заголовок виден на списке и на задаче.
- [ ] Динамический маршрут использует `await params`, `notFound()` и `generateStaticParams`.
- [ ] `not-found.tsx` показывается для несуществующей задачи, статус ответа — 404.
- [ ] Навигация — через `<Link>`, без перезагрузки документа (проверено в Network).
- [ ] Активный пункт меню подсвечивается (`usePathname`), есть программный переход (`useRouter`).
- [ ] `npm run build` проходит; в выводе есть `● /tasks/1…` (SSG).
- [ ] Метаданные: у страниц разные `<title>`, у задачи — из `generateMetadata`.

---

## Ожидаемый результат
Вы умеете строить навигацию в Next.js без единой строчки конфигурации роутера: страницы = файлы, разделы = папки, параметры = `[id]`, а переходы — `<Link>` и `useRouter`. Это база, на которой дальше появятся серверные компоненты и загрузка данных.
