import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTaskById, tasks } from '../../data/tasks';

interface TaskPageProps {
    // В Next.js 15+ params — это Promise: его нужно дождаться через await
    params: Promise<{ id: string }>;
}

// Указываем Next, для каких значений сегмента сгенерировать страницы заранее,
// на этапе сборки (SSG). В выводе build такие маршруты помечаются ● (SSG).
export function generateStaticParams() {
    return tasks.map((task) => ({ id: task.id }));
}

// Динамические метаданные: заголовок вкладки зависит от задачи
export async function generateMetadata({
    params,
}: TaskPageProps): Promise<Metadata> {
    const { id } = await params;
    const task = getTaskById(id);

    return {
        title: task ? task.title : 'Задача не найдена',
    };
}

export default async function TaskPage({ params }: TaskPageProps) {
    const { id } = await params;
    const task = getTaskById(id);

    // Нет задачи — показываем not-found.tsx со статусом 404
    if (!task) {
        notFound();
    }

    return (
        <article className="panel">
            <p className="breadcrumbs">
                <Link href="/tasks" className="text-link">
                    ← Все задачи
                </Link>
            </p>

            <h2>{task.title}</h2>
            <p className={task.done ? 'status done' : 'status active'}>
                {task.done ? 'выполнено' : 'активно'}
            </p>
            <p>{task.description}</p>

            <p className="note">
                Этот текст отрисован сервером из сегмента{' '}
                <code>[id]</code>: значение <code>id</code> пришло как{' '}
                <code>{id}</code> (тип <code>string</code>).
            </p>
        </article>
    );
}
