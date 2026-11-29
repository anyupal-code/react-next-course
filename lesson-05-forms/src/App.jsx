import { useState } from 'react';
import TaskForm from './components/TaskForm.jsx';
import TaskList from './components/TaskList.jsx';
import FilterBar from './components/FilterBar.jsx';
import { initialTasks } from './data/tasks.js';

function App() {
    // Единственный источник правды для списка задач — этот state.
    // Форма и список только сообщают наверх о действиях пользователя.
    const [tasks, setTasks] = useState(initialTasks);
    const [filter, setFilter] = useState('all');

    // Добавление: создаём новый массив с новой задачей в начале
    function addTask(title) {
        const newTask = {
            id: crypto.randomUUID(), // уникальный id для key
            title,
            done: false,
        };

        setTasks([newTask, ...tasks]);
    }

    // Удаление: новый массив без задачи с указанным id
    function removeTask(id) {
        setTasks(tasks.filter((task) => task.id !== id));
    }

    // Переключение выполнения
    function toggleTask(id) {
        setTasks(
            tasks.map((task) =>
                task.id === id ? { ...task, done: !task.done } : task
            )
        );
    }

    // Массовое действие: убрать все выполненные
    function clearCompleted() {
        setTasks(tasks.filter((task) => !task.done));
    }

    // Производные данные: вычисляем при рендере, в state не храним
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
            <p className="summary">
                Осталось {activeCount} из {tasks.length}
            </p>

            {/* Форма:"умная" часть (текст поля) — внутри неё, данные уходят наверх через onAdd */}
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
