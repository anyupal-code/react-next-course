import { useState } from 'react';
import TaskList from './components/TaskList.jsx';
import FilterBar from './components/FilterBar.jsx';
import { initialTasks } from './data/tasks.js';

function App() {
    // Состояние списка задач и текущего фильтра
    const [tasks, setTasks] = useState(initialTasks);
    const [filter, setFilter] = useState('all');

    // Производные данные: не храним их в state, а вычисляем при каждом рендере.
    // Дублировать список в состоянии — источник рассинхронизации.
    const visibleTasks =
        filter === 'active'
            ? tasks.filter((task) => !task.done)
            : filter === 'done'
              ? tasks.filter((task) => task.done)
              : tasks;

    const activeCount = tasks.filter((task) => !task.done).length;

    // Обновляем массив «иммутабельно»: создаём новый массив, а внутри — новый объект нужной задачи
    function toggleTask(id) {
        setTasks(
            tasks.map((task) =>
                task.id === id ? { ...task, done: !task.done } : task
            )
        );
    }

    return (
        <main className="app">
            <h1>Мои задачи</h1>

            <p className="summary">
                {/* Условие в JSX: 0 — это falsy, поэтому сравниваем явно */}
                Осталось {activeCount} из {tasks.length}
            </p>

            <FilterBar filter={filter} onChange={setFilter} />

            <TaskList tasks={visibleTasks} onToggle={toggleTask} />
        </main>
    );
}

export default App;
