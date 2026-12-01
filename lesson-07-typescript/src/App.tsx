import { useEffect, useState } from 'react';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import FilterBar from './components/FilterBar';
import ImportPanel from './components/ImportPanel';
import { initialTasks } from './data/tasks';
import { loadTasks, saveTasks } from './storage';
import type { Filter, Task } from './types';

function App() {
    // useState<Task[]> — явный generic: TypeScript знает, что в массиве только задачи.
    // loadTasks() возвращает Task[] | null, поэтому нужен ?? с исходными данными.
    const [tasks, setTasks] = useState<Task[]>(() => loadTasks() ?? initialTasks);

    // Литеральный тип Filter: 'all' | 'active' | 'done'
    const [filter, setFilter] = useState<Filter>('all');

    const activeCount = tasks.filter((task) => !task.done).length;
    const doneCount = tasks.length - activeCount;

    const visibleTasks: Task[] =
        filter === 'active'
            ? tasks.filter((task) => !task.done)
            : filter === 'done'
              ? tasks.filter((task) => task.done)
              : tasks;

    useEffect(() => {
        saveTasks(tasks);
    }, [tasks]);

    useEffect(() => {
        const base = 'Трекер задач';
        document.title = activeCount > 0 ? `(${activeCount}) ${base}` : base;

        return () => {
            document.title = base;
        };
    }, [activeCount]);

    // Типы параметров указаны явно — это контракт для дочерних компонентов
    function addTask(title: string): void {
        setTasks((prev) => [
            { id: crypto.randomUUID(), title, done: false },
            ...prev,
        ]);
    }

    function importTasks(imported: Task[]): void {
        setTasks((prev) => {
            const existing = new Set(prev.map((task) => task.id));
            const fresh = imported.filter((task) => !existing.has(task.id));
            return [...fresh, ...prev];
        });
    }

    function removeTask(id: string): void {
        setTasks((prev) => prev.filter((task) => task.id !== id));
    }

    function toggleTask(id: string): void {
        setTasks((prev) =>
            prev.map((task) =>
                task.id === id ? { ...task, done: !task.done } : task
            )
        );
    }

    function clearCompleted(): void {
        setTasks((prev) => prev.filter((task) => !task.done));
    }

    function resetAll(): void {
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
