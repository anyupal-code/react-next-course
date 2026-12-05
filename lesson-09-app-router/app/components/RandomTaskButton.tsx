'use client';

import { useRouter } from 'next/navigation';
import { tasks } from '../data/tasks';

// Программная навигация: useRouter().push(...) — когда переход зависит от действия,
// а не от обычной ссылки.
export default function RandomTaskButton() {
    const router = useRouter();

    function openRandomTask() {
        const index = Math.floor(Math.random() * tasks.length);
        router.push(`/tasks/${tasks[index].id}`);
    }

    return (
        <button type="button" className="button" onClick={openRandomTask}>
            Открыть случайную задачу
        </button>
    );
}
