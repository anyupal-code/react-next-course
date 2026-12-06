import type { Metadata } from 'next';
import Link from 'next/link';
import OptimisticBoard from '../../components/OptimisticBoard';
import { listTasks } from '../../lib/store';

export const metadata: Metadata = {
    title: 'Оптимистичное обновление',
};

export const dynamic = 'force-dynamic';

export default function OptimisticPage() {
    const tasks = listTasks();

    return (
        <main className="page">
            <p className="breadcrumbs">
                <Link href="/tasks" className="text-link">
                    ← К обычной форме
                </Link>
            </p>

            <h1>Оптимистичное обновление</h1>
            <p className="lead">
                Задача появляется в списке <strong>сразу</strong>, хотя сервер
                отвечает через 600 мс. Пока идёт запрос, у неё пометка
                «отправляем…». Если сервер вернёт ошибку, React откатит список.
            </p>

            <OptimisticBoard initialTasks={tasks} />

            <p className="note">
                Это <strong>те же данные</strong>, что и на странице «Задачи»:
                хранилище одно, а <code>revalidatePath</code> обновляет оба
                маршрута.
            </p>
        </main>
    );
}
