# Практическое задание к Уроку 6

## Цель работы
Добавить в трекер задач побочные эффекты: сохранение в `localStorage`, изменение заголовка вкладки и загрузку данных с сервера с состояниями `loading`/`error` и отменой запроса.

> Готовое решение лежит в папке урока. Задание рассчитано на самостоятельную сборку в отдельной папке (`my-lesson-06`), готовый код открывайте для сверки.

## Что нужно сделать

### Шаг 1. Проект
~~~bash
npm create vite@latest my-lesson-06 -- --template react
cd my-lesson-06
npm install
npm run dev
~~~

Очистите шаблон, скопируйте из урока 5 (`data/tasks.js`, `TaskForm`, `TaskList`, `TaskItem`, `FilterBar`, `styles.css`).

### Шаг 2. Модуль работы с хранилищем
`src/storage.js`:

~~~js
const STORAGE_KEY = 'react-course-tasks-v1';

export function loadTasks() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : null;
    } catch (error) {
        console.warn('Не удалось прочитать задачи:', error);
        return null;
    }
}

export function saveTasks(tasks) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
        console.warn('Не удалось сохранить задачи:', error);
    }
}
~~~

### Шаг 3. Ленивая инициализация + эффект сохранения
В `App.jsx`:

~~~jsx
import { useEffect, useState } from 'react';
import { loadTasks, saveTasks } from './storage.js';
import { initialTasks } from './data/tasks.js';

const [tasks, setTasks] = useState(() => loadTasks() ?? initialTasks);

// сохраняем при каждом изменении списка
useEffect(() => {
    saveTasks(tasks);
}, [tasks]);
~~~

Проверьте: добавьте задачу, обновите страницу — задача на месте. Затем удалите `[tasks]` из массива зависимостей (оставьте `[]`) и повторите — сохранение перестанет работать. Верните как было и объясните себе, почему.

### Шаг 4. Эффект во «внешней системе» — заголовок вкладки
~~~jsx
const activeCount = tasks.filter((task) => !task.done).length;

useEffect(() => {
    const base = 'Трекер задач';
    document.title = activeCount > 0 ? `(${activeCount}) ${base}` : base;

    return () => {
        document.title = base;   // cleanup
    };
}, [activeCount]);
~~~

### Шаг 5. Загрузка с сервера
`src/components/ImportPanel.jsx` — принимает `onImport(importedTasks)`:

~~~jsx
import { useEffect, useRef, useState } from 'react';

const API_URL = 'https://jsonplaceholder.typicode.com/todos?_limit=5';

function ImportPanel({ onImport }) {
    const [status, setStatus] = useState('idle');   // idle | loading | error
    const [error, setError] = useState('');
    const controllerRef = useRef(null);

    async function loadExamples() {
        controllerRef.current?.abort();             // отменяем предыдущий запрос
        const controller = new AbortController();
        controllerRef.current = controller;

        setStatus('loading');
        setError('');

        try {
            const response = await fetch(API_URL, { signal: controller.signal });
            if (!response.ok) throw new Error(`сервер ответил ${response.status}`);

            const data = await response.json();
            onImport(
                data.map((item) => ({
                    id: `api-${item.id}`,
                    title: item.title,
                    done: item.completed,
                }))
            );
            setStatus('idle');
        } catch (err) {
            if (err.name === 'AbortError') return;
            setError(err.message);
            setStatus('error');
        }
    }

    useEffect(() => () => controllerRef.current?.abort(), []);

    return (
        <section className="import">
            <button type="button" onClick={loadExamples} disabled={status === 'loading'}>
                {status === 'loading' ? 'Загружаем…' : 'Загрузить примеры с сервера'}
            </button>
            {status === 'error' && (
                <p className="error">
                    Не удалось загрузить: {error}.{' '}
                    <button type="button" className="link" onClick={loadExamples}>Повторить</button>
                </p>
            )}
        </section>
    );
}
~~~

В `App.jsx` добавьте импорт без дублей:

~~~jsx
function importTasks(imported) {
    setTasks((prev) => {
        const existing = new Set(prev.map((task) => task.id));
        const fresh = imported.filter((task) => !existing.has(task.id));
        return [...fresh, ...prev];
    });
}
~~~

### Шаг 6. Проверка (все сценарии)
1. Заголовок вкладки показывает количество активных задач и меняется при переключении.
2. Задачи сохраняются после F5; в `Application → Local Storage` виден ключ `react-course-tasks-v1`.
3. «Загрузить примеры» — кнопка меняется на «Загружаем…» и блокируется, затем добавляются 5 задач.
4. Повторное нажатие не создаёт дублей.
5. `Network → Offline` + «Загрузить примеры» → сообщение об ошибке и кнопка «Повторить».
6. В консоли нет предупреждений React.
7. В `Network` при первом запуске видно, что эффекты срабатывают дважды — это `StrictMode`, а не баг.

### Шаг 7. Дополнительно (закрепить материал)
1. **Сохранять фильтр** (`all`/`active`/`done`) в `localStorage` под отдельным ключом. Решите сами: это эффект или ленивая инициализация?
2. **Кнопка «Отмена»** рядом с загрузкой: вызвать `controllerRef.current.abort()` и убедиться, что `AbortError` не показывается как ошибка.
3. **Гонка ответов.** Уберите `abort()` перед новым запросом, сделайте два быстрых клика (в Network задержите один запрос через throttling) и посмотрите, чьи данные окажутся в списке. Верните отмену.
4. **Таймер сессии.** Показывайте «Страница открыта N сек.» через `setInterval` в эффекте с `[]` и обязательным `clearInterval` в cleanup. Уберите cleanup и понаблюдайте за скоростью счёта.
5. **Счётчик рендеров.** `useRef` + инкремент в теле компонента, вывести в консоль — увидите, сколько раз React перерисовывает компонент при вводе в поле.
6. **Свой хук** `useLocalStorage(key, initialValue)` — вынесите логику из `App.jsx` в `src/hooks/useLocalStorage.js`. Это первый шаг к переиспользуемым абстракциям.
7. **Заглушка вместо пустоты.** Пока `status === 'loading'`, показывайте skeleton-строки (`<li className="skeleton" />` × 3).

---

## Разбор кода (что происходит под капотом)

* **`useState(() => loadTasks() ?? initialTasks)`** — функция-инициализатор выполняется один раз, при первом рендере. `??` означает «если `null` — взять стартовые задачи». Без ленивой формы `localStorage` читался бы на каждом рендере.
* **`useEffect(() => saveTasks(tasks), [tasks])`** — после отрисовки React сравнивает `tasks` с предыдущим значением (по ссылке). Массив изменился только если вы вызвали `setTasks` — значит запись в хранилище происходит ровно при изменении данных.
* **`useEffect(..., [activeCount])`** — примитив в зависимостях: эффект срабатывает только при изменении числа. `return () => ...` — cleanup: React вызовет его перед следующим запуском и при размонтировании.
* **`useRef(null)`** — «коробочка» для значения, которая не вызывает перерисовку при изменении. Идеально для `AbortController` и DOM-узлов.
* **`controllerRef.current?.abort()`** — если предыдущий контроллер есть, отменяем его запрос. `?.` — опциональная цепочка: если `current` равно `null`, ничего не произойдёт.
* **`response.ok`** — `fetch` завершается успешно даже при 500, потому что HTTP-ответ получен. Ошибкой считается только сетевой сбой.
* **`if (err.name === 'AbortError') return;`** — отмена запроса — это не ошибка пользователя. Показывать ему красный текст было бы неправильно.
* **`id: \`api-${item.id}\``** — префикс защищает от столкновения `id` серверных задач с локальными UUID: `key` должен быть уникален.
* **`new Set(...)`** — быстрая проверка «такая задача уже есть?». Импорт можно нажимать сколько угодно — дублей не будет.

---

## Критерии готовности
- [ ] Задачи сохраняются в `localStorage` и восстанавливаются после перезагрузки страницы.
- [ ] Чтение хранилища — через ленивую инициализацию (`useState(() => ...)`), а не в теле компонента.
- [ ] Есть эффект с зависимостью `[tasks]` (сохранение) и эффект с cleanup (заголовок вкладки).
- [ ] Загрузка данных показывает три состояния: `idle`, `loading` (кнопка «Загружаем…» + `disabled`), `error` (текст + «Повторить»).
- [ ] Проверяется `response.ok`.
- [ ] Есть `AbortController`: отмена предыдущего запроса и отмена при размонтировании.
- [ ] Повторный импорт не создаёт дублей.
- [ ] Нет бесконечных рендеров и предупреждений в консоли.
- [ ] `localStorage` обёрнут в `try/catch`, ключ содержит версию.

---

## Ожидаемый результат
Вы научились работать с побочными эффектами: синхронизировать состояние с внешними системами, загружать данные и корректно обрабатывать все состояния запроса. Трекер задач теперь не теряет данные и умеет получать их с сервера — это ровно те навыки, которые понадобятся в Next.js.
