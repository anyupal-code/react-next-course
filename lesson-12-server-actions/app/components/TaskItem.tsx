import type { Task } from '../lib/types';
import { deleteTaskAction, toggleTaskAction } from '../tasks/actions';

// Обычный СЕРВЕРНЫЙ компонент: никакого 'use client'.
// Формы с action={serverAction} работают и без JavaScript в браузере.
export default function TaskItem({ task }: { task: Task }) {
    // .bind(null, task.id) — "привязываем" id к серверному действию на сервере.
    // Клиенту уходит только ссылка на действие с уже зашитым аргументом.
    const toggle = toggleTaskAction.bind(null, task.id);
    const remove = deleteTaskAction.bind(null, task.id);

    return (
        <li className={task.done ? 'task done' : 'task'}>
            <form action={toggle}>
                <button
                    type="submit"
                    className="toggle"
                    aria-label={
                        task.done
                            ? `Снять отметку с задачи: ${task.title}`
                            : `Отметить выполненной: ${task.title}`
                    }
                >
                    {task.done ? '✓' : '○'}
                </button>
            </form>

            <span className="task-title">{task.title}</span>

            <form action={remove}>
                <button
                    type="submit"
                    className="delete"
                    aria-label={`Удалить задачу: ${task.title}`}
                    title="Удалить"
                >
                    ✕
                </button>
            </form>
        </li>
    );
}
