import { useEffect, useState } from 'react';
import TaskForm from './components/TaskForm.jsx';
import TaskList from './components/TaskList.jsx';
import FilterBar from './components/FilterBar.jsx';
import ImportPanel from './components/ImportPanel.jsx';
import { initialTasks } from './data/tasks.js';
import { loadTasks, saveTasks } from './storage.js';

function App() {
    // ЛЕНИВАЯ инициализация: функция выполнится только при первом рендере.
    // Так мы читаем localStorage один раз и получаем сразу правильное начальное состояние.
    // (Если бы мы написали useState(loadTasks()), чтение происходило бы на каждом рендере.)
    const [tasks, setTasks] = useState(() => loadTasks() ?? initialTasks);
    const [filter, setFilter] = useState('all');

    const activeCount = tasks.filter((task) => !task.done).length;
    const doneCount = tasks.length - activeCount;

    const visibleTasks =
        filter === 'active'
            ? tasks.filter((task) => !task.done)
            : filter === 'done'
              ? tasks.filter((task) => task.done)
              : tasks;

    // ЭФФЕКТ 1: синхронизация состояния с внешним хранилищем.
    // Запускается после отрисовки и только когда изменился массив tasks.
    useEffect(() => {
        saveTasks(tasks);
    }, [tasks]);

    // ЭФФЕКТ 2: работа с внешней системой — заголовком вкладки.
    // Возвращаемая функция — это cleanup: вызывается перед следующим запуском эффекта
    // и при размонтировании компонента.
    useEffect(() => {
        const base = 'Трекер задач';
        document.title = activeCount > 0 ? `(${activeCount}) ${base}` : base;

        return () => {
            document.title = base;
        };
    }, [activeCount]);

    // Действия — это обработчики событий, а НЕ эффекты.
    // Функциональное обновление (prev => ...) защищает от устаревшего состояния.
    function addTask(title) {
        setTasks((prev) => [
            { id: crypto.randomUUID(), title, done: false },
            ...prev,
        ]);
    }

    function importTasks(imported) {
        setTasks((prev) => {
            const existing = new Set(prev.map((task) => task.id));
            const fresh = imported.filter((task) => !existing.has(task.id));
            return [...fresh, ...prev];
        });
    }

    function removeTask(id) {
        setTasks((prev) => prev.filter((task) => task.id !== id));
    }

    function toggleTask(id) {
        setTasks((prev) =>
            prev.map((task) =>
                task.id === id ? { ...task, done: !task.done } : task
            )
        );
    }

    function clearCompleted() {
        setTasks((prev) => prev.filter((task) => !task.done));
    }

    function resetAll() {
        setTasks(initialTasks);
    }

    return (
        <main className="app">
            <h1>Мои задачи</h1>
            <p className="summary">
                Осталось {activeCount} из {tasks.length}
            </p>

            <TaskForm onAdd={addTask} />
            <ImportPanel onImport={importTasks} />
            <FilterBar filter={filter} onChange={setFilter} />

            <TaskList
                tasks={visibleTasks}
                onToggle={toggleTask}
                onRemove={removeTask}
            />

            <footer className="footer">
                {doneCount > 0 && (
                    <button className="clear" onClick={clearCompleted}>
                        Очистить выполненные ({doneCount})
                    </button>
                )}
                <button className="clear reset-all" onClick={resetAll}>
                    Сбросить всё
                </button>
            </footer>

            <p className="hint">
                Задачи сохраняются в localStorage — обновите страницу, они останутся.
            </p>
        </main>
    );
}

export default App;
