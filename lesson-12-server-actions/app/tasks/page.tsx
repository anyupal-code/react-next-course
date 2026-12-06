import type { Metadata } from 'next';
import TaskForm from '../components/TaskForm';
import TaskItem from '../components/TaskItem';
import { listTasks } from '../lib/store';

export const metadata: Metadata = {
    title: 'Задачи',
};

// Данные лежат в памяти процесса — читаем их при каждом запросе.
// Без этого Next мог бы «запечь» список в HTML при сборке.
export const dynamic = 'force-dynamic';

export default function TasksPage() {
    const tasks = listTasks();
    const activeCount = tasks.filter((task) => !task.done).length;

    return (
        <main className="page">
            <h1>Задачи</h1>
            <p className="summary">
                Осталось {activeCount} из {tasks.length}
            </p>

            <TaskForm />

            <ul className="task-list">
                {tasks.map((task) => (
                    <TaskItem key={task.id} task={task} />
                ))}
            </ul>

            {tasks.length === 0 && (
                <p className="empty">Список пуст — добавьте первую задачу</p>
            )}

            <p className="note">
                Все кнопки — это формы с <code>action={'{serverAction}'}</code>.
                Никакого <code>fetch</code> в браузере нет: Next отправляет форму
                на сервер, выполняет действие и присылает обновлённое дерево.
            </p>
        </main>
    );
}
