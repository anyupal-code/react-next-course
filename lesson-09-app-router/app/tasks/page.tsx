import type { Metadata } from 'next';
import Link from 'next/link';
import { tasks } from '../data/tasks';

export const metadata: Metadata = {
    title: 'Список задач',
    description: 'Все задачи трекера — каждая ведёт на динамический маршрут /tasks/[id]',
};

export default function TasksPage() {
    const doneCount = tasks.filter((task) => task.done).length;

    return (
        <>
            <p className="summary">
                Выполнено {doneCount} из {tasks.length}. Нажмите на задачу —
                откроется <code>/tasks/id</code>, одна и та же страница
                для любого идентификатора.
            </p>

            <ul className="task-list">
                {tasks.map((task) => (
                    <li key={task.id} className={task.done ? 'task done' : 'task'}>
                        <Link href={`/tasks/${task.id}`} className="task-link">
                            <span className="task-title">{task.title}</span>
                            <span className="task-meta">
                                {task.done ? 'выполнено' : 'активно'} · #{task.id}
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>

            <p className="note">
                Здесь нет <code>onClick</code> и <code>router.push</code>: обычная
                ссылка <code>Link</code> с динамическим <code>href</code>.
            </p>
        </>
    );
}
