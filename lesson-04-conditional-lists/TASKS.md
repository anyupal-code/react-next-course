# Практическое задание к Уроку 4

## Цель работы
Собрать первый экран трекера задач: вывести список из данных, показать пустое состояние, отфильтровать задачи и переключать их выполнение — без мутации состояния.

> Готовое решение лежит в папке урока. Задание рассчитано на самостоятельную сборку в новой папке (`my-lesson-04`), готовый код открывайте для сверки.

## Что нужно сделать

### Шаг 1. Проект и данные
~~~bash
npm create vite@latest my-lesson-04 -- --template react
cd my-lesson-04
npm install
npm run dev
~~~

Очистите шаблон как в предыдущих уроках (удалить `App.css`, `index.css`, `assets/react.svg`, лишние импорты, поменять `<title>`).

Создайте `src/data/tasks.js`:

~~~js
export const initialTasks = [
    { id: 1, title: 'Разобраться, зачем нужен React', done: true },
    { id: 2, title: 'Сделать первую карточку на props', done: true },
    { id: 3, title: 'Выучить useState', done: false },
    { id: 4, title: 'Разобраться с условиями и списками', done: false },
    { id: 5, title: 'Начать финальный проект', done: false },
];
~~~

### Шаг 2. Компонент одной задачи
`src/components/TaskItem.jsx` — принимает `task` и `onToggle`:

~~~jsx
function TaskItem({ task, onToggle }) {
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
        </li>
    );
}

export default TaskItem;
~~~

### Шаг 3. Список с пустым состоянием
`src/components/TaskList.jsx` — ранний `return` для пустого списка и `map` с `key`:

~~~jsx
import TaskItem from './TaskItem.jsx';

function TaskList({ tasks, onToggle }) {
    if (tasks.length === 0) {
        return <p className="empty">Список пуст — отдыхаем 🎉</p>;
    }

    return (
        <ul className="task-list">
            {tasks.map((task) => (
                <TaskItem key={task.id} task={task} onToggle={onToggle} />
            ))}
        </ul>
    );
}

export default TaskList;
~~~

### Шаг 4. Состояние в `App.jsx`
~~~jsx
import { useState } from 'react';
import TaskList from './components/TaskList.jsx';
import { initialTasks } from './data/tasks.js';

function App() {
    const [tasks, setTasks] = useState(initialTasks);

    function toggleTask(id) {
        setTasks(
            tasks.map((task) =>
                task.id === id ? { ...task, done: !task.done } : task
            )
        );
    }

    const activeCount = tasks.filter((task) => !task.done).length;

    return (
        <main className="app">
            <h1>Мои задачи</h1>
            <p className="summary">Осталось {activeCount} из {tasks.length}</p>
            <TaskList tasks={tasks} onToggle={toggleTask} />
        </main>
    );
}

export default App;
~~~

Проверьте: галочки должны переключаться, а текст выполненной задачи — зачёркиваться (добавьте стиль `.task.done span { text-decoration: line-through; color: #9aa5b1; }`).

### Шаг 5. Фильтр
Создайте `src/components/FilterBar.jsx`:

~~~jsx
const FILTERS = [
    { value: 'all', label: 'Все' },
    { value: 'active', label: 'Активные' },
    { value: 'done', label: 'Выполненные' },
];

function FilterBar({ filter, onChange }) {
    return (
        <div className="filters">
            {FILTERS.map((item) => (
                <button
                    key={item.value}
                    className={item.value === filter ? 'filter active' : 'filter'}
                    onClick={() => onChange(item.value)}
                >
                    {item.label}
                </button>
            ))}
        </div>
    );
}

export default FilterBar;
~~~

В `App.jsx` добавьте второй `useState` и вычисление видимых задач **до** `return`:

~~~jsx
const [filter, setFilter] = useState('all');

const visibleTasks =
    filter === 'active'
        ? tasks.filter((task) => !task.done)
        : filter === 'done'
          ? tasks.filter((task) => task.done)
          : tasks;
~~~

И выведите в разметке:

~~~jsx
<FilterBar filter={filter} onChange={setFilter} />
<TaskList tasks={visibleTasks} onToggle={toggleTask} />
~~~

### Шаг 6. Проверка (пройдите все сценарии)
1. «Все» — 5 задач, две зачёркнуты.
2. Клик по незаполненной задаче — она зачёркивается, счётчик уменьшается.
3. «Активные» — только незавершённые.
4. «Выполненные» — только завершённые, в том же порядке, что и в общем списке.
5. Отметьте все задачи и нажмите «Активные» — появляется заглушка (не пустой белый блок и не цифра `0`).
6. В консоли нет предупреждений про `key` и про `checked` без `onChange`.

### Шаг 7. Дополнительно (закрепить материал)
1. **Пустые состояния разные.** Если задач нет вообще — «Задач пока нет». Если пусто из-за фильтра — «Нет задач в этом фильтре». Передайте в `TaskList` дополнительный prop (например, `emptyText`).
2. **Баннер «Все задачи выполнены»** через `&&`: показывайте `<p className="all-done">Все задачи выполнены! 🎉</p>`, когда `activeCount === 0 && tasks.length > 0`.
3. **Ловушка `0`.** Временно напишите `{activeCount && <p>Осталось: {activeCount}</p>}` и отметьте все задачи выполненными — убедитесь, что на экране появился `0`. Исправьте на `activeCount > 0 && ...` и объясните себе, почему так.
4. **Мутация (почувствуйте разницу).** Замените в `toggleTask` иммутабельный вариант на `tasks[0].done = !tasks[0].done` (без нового массива) — интерфейс не обновится. Верните правильный вариант.
5. **Плохой `key`.** Поставьте `key={index}` вместо `key={task.id}`, добавьте в `App` кнопку «Сортировать по алфавиту» (`setTasks([...tasks].sort((a, b) => a.title.localeCompare(b.title)))`) и понаблюдайте, что происходит с галочками.
6. **Счётчик выполненных** в шапке: «Выполнено 2 из 5».
7. Вынесите стили в `src/styles.css` и подключите через `import './styles.css'` в `main.jsx`.

---

## Разбор кода (что происходит под капотом)

* **`tasks.map((task) => <TaskItem ... />)`** — данные превращаются в массив React-элементов. React рендерит массив как последовательность узлов.
* **`key={task.id}`** — по ключу React сопоставляет элементы между рендерами: понял, что задача с `id: 3` та же самая, и обновил только её.
* **`{ ...task, done: !task.done }`** — создаётся новый объект задачи. Старый массив и старые объекты не меняются, новый массив — новая ссылка, поэтому `setTasks` видит изменение и перерисовывает компонент.
* **`if (tasks.length === 0) return <p>...</p>`** — ранний возврат: остальная разметка не выполняется, React рисует только заглушку.
* **`className={task.done ? 'task done' : 'task'}`** — условный класс. Атрибут `class` в React называется `className`.
* **`filter` в состоянии** — это «действие пользователя», его хранить нужно. А `visibleTasks` — производные данные, они вычисляются каждый рендер и **не** дублируются в состоянии.
* **`onChange={() => onToggle(task.id)}`** — дочерний компонент не знает, как менять состояние: он только сообщает наверх, какую задачу тронули. Родитель решает, что делать. Это и есть односторонний поток данных.

---

## Критерии готовности
- [ ] Список задач рендерится из массива через `map`, у элементов есть `key` из `id`.
- [ ] Работает пустое состояние (ранний `return`), на экране не появляется `0`.
- [ ] Галочка переключает `done` без мутации исходного массива.
- [ ] Фильтры «Все / Активные / Выполненные» работают, активный фильтр выделен.
- [ ] Счётчик оставшихся задач правильный.
- [ ] В консоли нет предупреждений React.

---

## Ожидаемый результат
Вы научились превращать данные в интерфейс: условия, списки, `key` и иммутабельные обновления — это три инструмента, которыми вы будете пользоваться в каждом React-проекте. У вас появился первый экран будущего трекера задач.
