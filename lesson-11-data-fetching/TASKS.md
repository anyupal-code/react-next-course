# Практическое задание к Уроку 11

## Цель работы
Загрузить данные с API в серверных компонентах, показать состояния загрузки через `loading.tsx` и `Suspense`, измерить эффект кэширования `fetch` и научиться обновлять данные по кнопке.

> Готовое решение — в папке урока. Собирайте свою версию в отдельной папке (`my-lesson-11`).

## Что нужно сделать

### Шаг 1. Проект
~~~bash
npx create-next-app@latest my-lesson-11 --typescript --app --no-tailwind --no-src-dir
cd my-lesson-11
npm run dev
~~~

API: `https://jsonplaceholder.typicode.com`
* `GET /posts?_limit=8` — список постов;
* `GET /posts/1` — один пост;
* `GET /comments?postId=1` — комментарии.

### Шаг 2. Слой работы с API
`app/lib/api.ts`:

~~~ts
const BASE = 'https://jsonplaceholder.typicode.com';

export interface Post {
    userId: number;
    id: number;
    title: string;
    body: string;
}

export interface Comment {
    postId: number;
    id: number;
    name: string;
    email: string;
    body: string;
}

export async function getPosts(limit = 8): Promise<Post[]> {
    const response = await fetch(`${BASE}/posts?_limit=${limit}`, { cache: 'no-store' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
}

export async function getPost(id: string): Promise<Post | null> {
    const response = await fetch(`${BASE}/posts/${id}`, { cache: 'no-store' });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
}

export async function getComments(postId: string): Promise<Comment[]> {
    await new Promise((r) => setTimeout(r, 1200));   // искусственная задержка для демонстрации
    const response = await fetch(`${BASE}/comments?postId=${postId}`, { cache: 'no-store' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
}
~~~

### Шаг 3. Список постов + `loading.tsx`
* `app/posts/page.tsx` — `async` компонент, `await getPosts()`, вывод списка ссылками на `/posts/[id]`.
* `app/posts/loading.tsx` — заглушка со skeleton-строками.

Чтобы заглушку было видно, добавьте в `getPosts` искусственную задержку `await new Promise(r => setTimeout(r, 700))` (и не забудьте пометить в тексте страницы, что задержка учебная).

### Шаг 4. Пост и комментарии через `Suspense`
`app/posts/[id]/page.tsx`:

~~~tsx
const { id } = await params;
const post = await getPost(id);
if (!post) notFound();

return (
    <>
        <article><h1>{post.title}</h1><p>{post.body}</p></article>
        <Suspense fallback={<p>Загружаем комментарии…</p>}>
            <Comments postId={id} />
        </Suspense>
    </>
);
~~~

`app/components/Comments.tsx` — серверный `async` компонент, который вызывает `getComments`.

### Шаг 5. Страница с режимами кэша
`app/cache-demo/page.tsx` — три блока, каждый делает один и тот же запрос со своей стратегией и замеряет время:

~~~tsx
async function measure(init: RequestInit) {
    const startedAt = Date.now();
    const response = await fetch(`${BASE}/posts?_limit=5`, init);
    const data = await response.json();
    return { ms: Date.now() - startedAt, count: Array.isArray(data) ? data.length : 0 };
}

const [fresh, cached, revalidated] = await Promise.all([
    measure({ cache: 'no-store' }),
    measure({ cache: 'force-cache' }),
    measure({ next: { revalidate: 60 } }),
]);
~~~

Выведите три числа крупно. Рядом — кнопка «Перезапросить страницу».

### Шаг 6. Кнопка обновления
`app/components/RefreshButton.tsx` (`'use client'`) — `useRouter()` + `useTransition()` + `router.refresh()`.

### Шаг 7. Проверки (записать результаты)
1. **Dev-режим.** Откройте `/cache-demo`, нажимайте кнопку и записывайте тройки чисел. Ожидаемо: `no-store` остаётся в районе десятков-сотен мс, кэшированные падают до единиц.
2. **Network.** На `/posts` запросов к `jsonplaceholder` из браузера нет.
3. **Стриминг.** В терминале:
   ~~~bash
   curl -s -N http://localhost:3000/posts | head -c 2000 | grep -o 'Загружаем посты…'
   ~~~
   В первых байтах — заглушка.
4. **Build-маркеры.** `npm run build` → в выводе `○ /` и `ƒ /posts`, `ƒ /cache-demo`, `ƒ /posts/[id]`.
5. **Production.** `npm run start` и повторите пункт 1: разница между режимами станет ещё заметнее (у автора курса получилось 318/318/318 → 51/3/3).
6. **404.** Откройте `/posts/9999` — страница 404 и статус 404.

### Шаг 8. Дополнительно (закрепить материал)
1. **`error.tsx`.** Добавьте `app/posts/error.tsx` (клиентский, с кнопкой `reset()`), сломайте URL в `api.ts` и посмотрите, что увидит пользователь.
2. **Маршрутный `revalidate`.** Добавьте в `app/posts/page.tsx` строку `export const revalidate = 10;` и убедитесь по выводу `build`, что страница стала статической/ISR (`○` с указанием revalidate), а не `ƒ`.
3. **`force-dynamic`.** На странице поста добавьте `export const dynamic = 'force-dynamic'` — проверьте, что время рендера меняется на каждом запросе.
4. **`notFound` и `generateMetadata`.** Убедитесь, что заголовок вкладки для поста берётся из данных, а для несуществующего поста — «Пост не найден».
5. **Дедупликация.** Вызовите `getPost(id)` дважды (в `page.tsx` и `generateMetadata`) и убедитесь по счётчику в консоли dev-сервера, что запрос ушёл один раз.
6. **Skeleton без CSS-анимации.** Сделайте заглушку из блоков с фиксированной высотой и сравните, насколько приятнее она выглядит, чем текст «Загрузка…».
7. **`cache-demo` с параметром.** Сделайте страницу `/cache-demo/[mode]` с тремя вариантами через `generateStaticParams` — так кэш можно показывать на трёх отдельных страницах.

---

## Разбор кода (что происходит под капотом)

* **`async` серверный компонент** — Next выполняет функцию, ждёт `await`, получает JSX и превращает его в HTML + описание дерева. В браузер не уходит ни функция, ни ключи API.
* **`loading.tsx`** — Next автоматически оборачивает сегмент в `Suspense`. Пока `page.tsx` не завершился, в потоке ответа идёт fallback.
* **`Suspense` внутри страницы** — границы стриминга задаёт автор. Всё, что до `Suspense`, отдаётся сразу; его содержимое «доезжает» позже.
* **`cache: 'no-store'`** — запрещает кэш. Запрос выполняется на каждом рендере, страница становится динамической (`ƒ`).
* **`next: { revalidate: 60 }`** — кэш с временной меткой. Первый запрос — в сеть, следующие 60 секунд — из кэша (замеры: 318 мс → 3 мс).
* **`cache: 'force-cache'`** — кэш до пересборки. Удобно для редко меняющихся данных (справочники, настройки).
* **`router.refresh()`** — клиент просит сервер заново выполнить серверные компоненты маршрута; React обновляет дерево, не теряя состояние клиентских компонентов. `useTransition` показывает «в процессе».
* **`Promise.all([])`** в `cache-demo` — три запроса идут параллельно, иначе замеры влияли бы друг на друга.
* **`○` и `ƒ` в выводе `build`** — итог анализа: какие маршруты можно отдать статикой, а какие нужно рендерить по запросу.

---

## Критерии готовности
- [ ] `/posts` грузит данные на сервере, есть `loading.tsx` со заглушкой.
- [ ] `/posts/[id]` использует `await params`, `notFound()` при отсутствии поста.
- [ ] Комментарии обёрнуты в `Suspense` и приходят позже страницы (проверено curl-ом).
- [ ] `/cache-demo` показывает три режима кэша с реальными замерами.
- [ ] Кнопка «Перезапросить страницу» работает через `router.refresh()`.
- [ ] `npm run build` показывает `○ /` и `ƒ` у динамических маршрутов.
- [ ] Запросов к API из браузера нет (проверено в Network).
- [ ] Проверены «холодный» и «тёплый» кэш в production-режиме.

---

## Ожидаемый результат
Вы умеете загружать данные на сервере, показывать заглушки и стримить медленные части страницы, осознанно выбирать режим кэширования и обновлять данные по действию пользователя. Следующий шаг — менять данные на сервере через Server Actions.
