'use client';

import { useOptimistic } from 'react';
import type { Task } from '../lib/types';
import { addTaskAction } from '../tasks/actions';

interface OptimisticTask extends Task {
    pending?: boolean;
}

export default function OptimisticBoard({
    initialTasks,
}: {
    initialTasks: Task[];
}) {
    // useOptimistic: показываем результат ДО ответа сервера.
    // Второй аргумент — функция, которая добавляет "временное" состояние.
    const [tasks, addOptimisticTask] = useOptimistic<OptimisticTask[], string>(
        initialTasks,
        (currentTasks, title) => [
            { id: `temp-${Date.now()}`, title, done: false, pending: true },
            ...currentTasks,
        ]
    );

    async function createWithOptimisticUpdate(formData: FormData) {
        const raw = formData.get('title');
        const title = typeof raw === 'string' ? raw.trim() : '';

        if (title.length < 3) return;

        // 1. Сразу показываем задачу в списке
        addOptimisticTask(title);

        // 2. Ждём настоящий ответ сервера (там искусственная задержка 600 мс),
        //    после чего revalidatePath подменит оптимистичные данные реальными
        await addTaskAction(formData);
    }

    return (
        <>
            <form action={createWithOptimisticUpdate} className="task-form">
                <input
                    type="text"
                    name="title"
                    placeholder="Задача появится мгновенно…"
                    aria-label="Название новой задачи"
                    autoComplete="off"
                />
                <button type="submit">Добавить</button>
            </form>

            <ul className="task-list">
                {tasks.map((task) => (
                    <li
                        key={task.id}
                        className={`task${task.done ? ' done' : ''}${
                            task.pending ? ' pending' : ''
                        }`}
                    >
                        <span className="toggle-static">
                            {task.done ? '✓' : '○'}
                        </span>
                        <span className="task-title">{task.title}</span>
                        {task.pending && (
                            <span className="pending-label">отправляем…</span>
                        )}
                    </li>
                ))}
            </ul>
        </>
    );
}
