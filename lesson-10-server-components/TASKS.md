# Практическое задание к Уроку 10

## Цель работы
Разделить приложение на серверные и клиентские компоненты, убедиться, что секреты и серверный код не попадают в бандл, освоить композицию через `children` и замок `server-only`.

> Готовое решение — в папке урока. Собирайте свою версию в отдельной папке (`my-lesson-10`).

## Что нужно сделать

### Шаг 1. Проект
~~~bash
npx create-next-app@latest my-lesson-10 --typescript --app --no-tailwind --no-src-dir
cd my-lesson-10
npm install server-only
npm run dev
~~~

### Шаг 2. Серверный модуль с секретом
`app/server/secrets.ts`:

~~~ts
import 'server-only';
import { createHash, randomBytes } from 'node:crypto';

export const SECRET_TOKEN =
    process.env.APP_SECRET_TOKEN ?? 'demo-секрет-не-показывать-в-браузере';

export function maskSecret(value: string): string {
    if (value.length <= 12) return '•'.repeat(value.length);
    return `${value.slice(0, 4)}…${value.slice(-4)}`;
}

export function hashText(text: string): string {
    return createHash('sha256').update(text).digest('hex').slice(0, 16);
}

export function makeNonce(): string {
    return randomBytes(8).toString('hex');
}

export function serverFacts() {
    return {
        node: process.version,
        platform: process.platform,
        pid: process.pid,
    };
}
~~~

### Шаг 3. Серверная страница
В `app/page.tsx` (файл **без** `'use client'`) выведите:

* `serverFacts()` — версия Node, платформа, pid;
* `maskSecret(SECRET_TOKEN)` и длину секрета;
* `hashText(...)` — хеш от секрета и одноразового числа.

Добавьте `export const dynamic = 'force-dynamic';` — тогда хеш/число меняются при каждом обновлении страницы.

### Шаг 4. Клиентские компоненты
1. `app/components/ClientCounter.tsx` — счётчик на `useState` (`'use client'`).
2. `app/components/ClientEnvProbe.tsx`:

~~~tsx
'use client';

const secretFromEnv = process.env.APP_SECRET_TOKEN;

export default function ClientEnvProbe() {
    return (
        <p>
            В браузере process.env.APP_SECRET_TOKEN ={' '}
            <strong>{String(secretFromEnv)}</strong>
        </p>
    );
}
~~~

Подключите оба на странице. Убедитесь, что счётчик работает, а вместо секрета — `undefined`.

### Шаг 5. Проверка бандла (обязательно)
~~~bash
npm run build
grep -rl createHash  .next/static    # должно быть пусто
grep -rl maskSecret  .next/static    # пусто
grep -rl node:crypto .next/static    # пусто
grep -rl 'Кликов'    .next/static    # 1 файл (клиентский компонент на месте)
grep -rl useState    .next/static    # несколько файлов
~~~

Запишите вывод в отчёт. Если `createHash` нашёлся — найдите, какой клиентский компонент его импортировал.

### Шаг 6. Композиция через `children`
`app/components/ClientPanel.tsx` (`'use client'`) — оболочка со счётчиком кликов, которая рендерит `children`. На серверной странице передайте в него серверную разметку (например, одноразовое число). Убедитесь, что содержимое видно, а кнопка внутри панели работает.

Затем попробуйте **импортировать** серверный компонент внутрь клиентского (`import ServerThing from '../server/...'`) — получите ошибку. Верните композицию через `children`.

### Шаг 7. Замок `server-only`
Добавьте в `ClientEnvProbe.tsx` строку `import 'server-only';` и сохраните. Dev-сервер должен вернуть ошибку:

~~~
Error: You're importing a module that depends on "server-only" into a React Client Component module.
This API is only available in Server Components but one of its parents is marked with "use client".
~~~

Запишите текст, уберите импорт.

### Шаг 8. Переменные окружения
1. Создайте `.env.local`:

~~~bash
APP_SECRET_TOKEN=мой-секрет-123
NEXT_PUBLIC_APP_NAME=Трекер задач
~~~

2. Перезапустите dev-сервер.
3. Убедитесь: `APP_SECRET_TOKEN` виден только на сервере (в клиенте `undefined`), а `NEXT_PUBLIC_APP_NAME` доступен и в клиентском компоненте.
4. Проверьте: `grep -rl 'мой-секрет-123' .next/static` → пусто, а `grep -rl 'Трекер задач'` → найдёт.

### Шаг 9. Что можно передать через границу
Проверьте экспериментально (временно, затем верните):

| Что передаём | Ожидаемо |
|---|---|
| `date={new Date()}` в клиентский компонент | работает, приходит `Date` |
| `onPick={() => {}}` | `Error: Event handlers cannot be passed to Client Component props` |
| объект `{ id: 1, title: 'x' }` | работает |
| функцию внутри объекта | ошибка |

### Шаг 10. Дополнительно (закрепить материал)
1. **Тяжёлая зависимость.** Установите, например, `date-fns` и форматируйте дату в серверном компоненте. Проверьте `grep -rl date-fns .next/static` — библиотеки в клиенте нет.
2. **`next/dynamic`.** Если тяжёлый компонент всё же нужен в браузере, подключите его через `dynamic(() => import(...), { ssr: false })`.
3. **Граница как можно ниже.** Возьмите страницу из урока 9 и оставьте `'use client'` только у `NavLink` и `RandomTaskButton` — сравните размер `.next/static/chunks` до и после.
4. **Счётчик кликов в серверном компоненте.** Попробуйте добавить `useState` в `page.tsx` и прочитайте ошибку целиком.
5. **`server-only` для «внутреннего API».** Сделайте модуль `app/server/db.ts` с имитацией запроса к БД и закройте его `server-only`.

---

## Разбор кода (что происходит под капотом)

* **`'use client'`** — директива-маркер для сборщика: всё поддерево импортов от этого файла уходит в клиентский бандл. Поэтому один тяжёлый импорт в клиентском компоненте увеличивает загрузку.
* **Серверный компонент** выполняется в Node.js на каждый запрос (или при сборке). Его JSX превращается в описание дерева и HTML; исходный код в браузер не попадает.
* **`process.env.APP_SECRET_TOKEN`** на сервере читается из окружения процесса. В клиентском бандле Next подставляет только переменные `NEXT_PUBLIC_*`; остальные остаются `undefined`.
* **`node:crypto`** работает только в Node.js. Если такой модуль попал в клиентскую ветку, сборка/рендер падают — это и есть «защита от утечки на уровне платформы».
* **`server-only`** — пакет, чей клиентский вариант сразу выбрасывает исключение. Он не защищает данные напрямую, а ломает сборку, если кто-то случайно импортировал серверный модуль в браузерную ветку.
* **`children`** — единственный корректный способ «вложить» серверный компонент в клиентский: React формирует `children` до выполнения клиентского компонента, поэтому в него попадает уже готовый результат.
* **Сериализация props.** Через RSC-границу передаются только сериализуемые значения (примитивы, массивы, объекты, `Date`, `Promise`). Функции и экземпляры классов — нет.

---

## Критерии готовности
- [ ] Есть серверный модуль с `import 'server-only'`, использующий `node:crypto`.
- [ ] На странице: серверные данные (Node, pid), замаскированный секрет, хеш.
- [ ] Клиентский компонент показывает `undefined` вместо секрета.
- [ ] `grep` по `.next/static` подтверждает: серверного кода в клиенте нет, клиентский — есть.
- [ ] Работает композиция `ClientPanel` + серверные `children`.
- [ ] Получена и записана ошибка `server-only` при импорте в клиентский компонент.
- [ ] Проверены `APP_SECRET_TOKEN` и `NEXT_PUBLIC_*` в `.env.local`.
- [ ] Проверена передача `Date` (работает) и функции (ошибка).

---

## Ожидаемый результат
Вы умеете осознанно делить приложение на серверную и клиентскую части: секреты и тяжёлая логика остаются на сервере, интерактивность живёт в клиентских компонентах, а между ними — строгая, но гибкая граница. Это фундамент Server Actions в уроке 12.
