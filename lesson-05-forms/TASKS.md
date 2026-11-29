# Практическое задание к Уроку 5

## Цель работы
Сделать трекер задач полностью рабочим: добавить форму создания задачи с валидацией, удаление и очистку выполненных, а состояние списка поднять в `App`.

> Готовое решение — в папке урока. Собирайте свою версию в отдельной папке (`my-lesson-05`), а готовый код открывайте для сверки.

## Что нужно сделать

### Шаг 1. Проект
~~~bash
npm create vite@latest my-lesson-05 -- --template react
cd my-lesson-05
npm install
npm run dev
~~~

Очистите шаблон, как в предыдущих уроках. В этом уроке нужны файлы из урока 4 (`data/tasks.js`, `TaskList`, `TaskItem`, `FilterBar`) — скопируйте их и добавьте новое.

### Шаг 2. Форма с контролируемым полем
`src/components/TaskForm.jsx`:

~~~jsx
import { useState } from 'react';

function TaskForm({ onAdd }) {
    const [title, setTitle] = useState('');
    const [error, setError] = useState('');

    function handleSubmit(event) {
        event.preventDefault();

        const trimmed = title.trim();

        if (trimmed.length < 3) {
            setError('Название должно содержать хотя бы 3 символа');
            return;
        }

        onAdd(trimmed);
        setTitle('');
        setError('');
    }

    return (
        <form className="task-form" onSubmit={handleSubmit}>
            <input
                type="text"
                value={title}
                onChange={(event) => {
                    setTitle(event.target.value);
                    if (error) setError('');
                }}
                placeholder="Что нужно сделать?"
                aria-label="Название новой задачи"
            />
            <button type="submit" disabled={title.trim().length < 3}>
                Добавить
            </button>
            {error && <p className="error">{error}</p>}
        </form>
    );
}

export default TaskForm;
~~~

### Шаг 3. Поднять состояние в `App.jsx`
~~~jsx
import { useState } from 'react';
import TaskForm from './components/TaskForm.jsx';
import TaskList from './components/TaskList.jsx';
import FilterBar from './components/FilterBar.jsx';
import { initialTasks } from './data/tasks.js';

function App() {
    const [tasks, setTasks] = useState(initialTasks);
    const [filter, setFilter] = useState('all');

    function addTask(title) {
        setTasks([{ id: crypto.randomUUID(), title, done: false }, ...tasks]);
    }

    function removeTask(id) {
        setTasks(tasks.filter((task) => task.id !== id));
    }

    function toggleTask(id) {
        setTasks(
            tasks.map((task) =>
                task.id === id ? { ...task, done: !task.done } : task
            )
        );
    }

    function clearCompleted() {
        setTasks(tasks.filter((task) => !task.done));
    }

    const visibleTasks =
        filter === 'active'
            ? tasks.filter((task) => !task.done)
            : filter === 'done'
              ? tasks.filter((task) => task.done)
              : tasks;

    const activeCount = tasks.filter((task) => !task.done).length;
    const doneCount = tasks.length - activeCount;

    return (
        <main className="app">
            <h1>Мои задачи</h1>
            <p className="summary">Осталось {activeCount} из {tasks.length}</p>

            <TaskForm onAdd={addTask} />
            <FilterBar filter={filter} onChange={setFilter} />

            <TaskList
                tasks={visibleTasks}
                onToggle={toggleTask}
                onRemove={removeTask}
            />

            {doneCount > 0 && (
                <footer className="footer">
                    <button className="clear" onClick={clearCompleted}>
                        Очистить выполненные ({doneCount})
                    </button>
                </footer>
            )}
        </main>
    );
}

export default App;
~~~

> В `data/tasks.js` замените числовые `id` на строки (`'1'`, `'2'`...): новые задачи получают UUID-строку, а смешивать типы в `key` — плохая привычка.

### Шаг 4. Кнопка удаления в `TaskItem`
~~~jsx
<li className={task.done ? 'task done' : 'task'}>
    <label>
        <input type="checkbox" checked={task.done} onChange={() => onToggle(task.id)} />
        <span>{task.title}</span>
    </label>
    <button
        className="delete"
        onClick={() => onRemove(task.id)}
        aria-label={`Удалить задачу: ${task.title}`}
        title="Удалить"
    >
        ✕
    </button>
</li>
~~~

И пробросьте `onRemove` через `TaskList` (пропсом, как `onToggle`).

### Шаг 5. Проверка (обязательные сценарии)
1. Текст из 2 символов → кнопка неактивна, Enter показывает ошибку.
2. Начали печатать длиннее → ошибка исчезла, кнопка активна.
3. Enter или клик по «Добавить» → задача появляется **сверху**, поле пустое, счётчик обновился.
4. Текст из одних пробелов (`      `) не добавляется.
5. «✕» удаляет именно ту задачу, на которой нажали.
6. Фильтры работают, после удаления последней задачи в фильтре появляется заглушка.
7. В консоли нет предупреждений React (особенно про `value` без `onChange` и про `key`).

### Шаг 6. Дополнительно (закрепить материал)
1. **Общий обработчик для двух полей.** Добавьте в задачу `priority` (`'normal'` / `'high'`) и в форму — `<select name="priority">`. Используйте один `handleChange` с `event.target.name` и вычисляемым ключом `[name]: value`.
2. **Визуальная метка важности.** Показывайте у приоритетных задач бейдж «важно» через `{task.priority === 'high' && <span className="badge">важно</span>}`.
3. **Счётчики.** Добавьте в шапку «Выполнено: N».
4. **Ограничение длины.** Не давайте ввести больше 100 символов (`maxLength` на `<input>`), а в валидации проверяйте верхнюю границу.
5. **Проверьте питфолл с `type="button"`.** Уберите `type="button"` у кнопок фильтра и нажмите «Активные» — увидите, что форма отправляется (и, если поле пустое, появляется ошибка). Объясните себе, почему.
6. **Проверьте необходимость `preventDefault`.** Уберите `event.preventDefault()`, введите задачу и нажмите Enter. Посмотрите на URL и на список после перезагрузки страницы.
7. **Автофокус.** Поставьте `autoFocus` на поле ввода и убедитесь, что курсор сразу в нём.
8. **Стили.** Перенесите инлайновые стили в `src/styles.css` и подключите файл в `main.jsx`.

---

## Разбор кода (что происходит под капотом)

* **`value={title} + onChange`** — поле «привязано» к состоянию. React полностью контролирует его значение: меняется `title` — меняется текст в поле.
* **`event.preventDefault()`** в `onSubmit` — перехватываем отправку формы, чтобы браузер не делал навигацию. Дальше всё делает наш код.
* **`title.trim()`** — убирает пробелы по краям, поэтому `"  купить хлеб  "` превращается в `"купить хлеб"`, а строка из пробелов отклоняется.
* **`onAdd(trimmed)`** — форма не создаёт задачу и не трогает массив. Она лишь передаёт строку наверх. Это и есть подъём состояния: данные и логика списка живут в `App`.
* **`setTasks([newTask, ...tasks])`** — новый массив: первым элементом новая задача, дальше все старые. Старый массив не меняется, поэтому React видит изменение и перерисовывает список.
* **`crypto.randomUUID()`** — генерирует уникальный `id` для `key` и для операций удаления/переключения.
* **`{doneCount > 0 && <footer>...</footer>}`** — кнопка «Очистить выполненные» появляется только когда есть что очищать (условный рендеринг из урока 4).
* **`activeCount` / `visibleTasks`** — производные данные, вычисляются при каждом рендере и не хранятся в состоянии.

---

## Критерии готовности
- [ ] Задачу можно добавить через форму (Enter и кнопка работают одинаково).
- [ ] Поле ввода контролируемое: `value` + `onChange`, без предупреждений в консоли.
- [ ] Есть валидация: минимум 3 символа, `trim()`, сообщение об ошибке появляется и исчезает.
- [ ] Кнопка «Добавить» неактивна при невалидном вводе.
- [ ] Задача удаляется по «✕», фильтры и счётчики корректны после удаления.
- [ ] «Очистить выполненные» работает и исчезает, когда выполненных нет.
- [ ] Массив задач в состоянии нигде не мутируется (нет `push`, `splice`, `sort` «на месте»).
- [ ] `tasks` хранится в `App`, а не в форме или списке; связь — через props и callbacks.

---

## Ожидаемый результат
У вас работает настоящий маленький трекер задач: ввод, валидация, добавление, удаление, фильтрация. Вы поняли главный архитектурный принцип React — состояние живёт в общем предке, данные текут вниз, события поднимаются вверх.
