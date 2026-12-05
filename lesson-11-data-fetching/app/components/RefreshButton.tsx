'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';

// router.refresh() заставляет сервер заново выполнить серверные компоненты
// текущей страницы и прислать свежий результат — без перезагрузки браузера.
// useTransition показывает, что обновление идёт.
export default function RefreshButton() {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();

    return (
        <button
            type="button"
            className="button"
            disabled={isPending}
            onClick={() => startTransition(() => router.refresh())}
        >
            {isPending ? 'Обновляем…' : 'Перезапросить страницу'}
        </button>
    );
}
