import { useEffect, useRef, useState } from 'react';
import type { ApiTodo, LoadStatus, Task } from '../types';

const API_URL = 'https://jsonplaceholder.typicode.com/todos?_limit=5';

interface ImportPanelProps {
    onImport: (tasks: Task[]) => void;
}

function ImportPanel({ onImport }: ImportPanelProps) {
    // LoadStatus — union из трёх строк. Опечатка вроде 'loadingg' не скомпилируется
    const [status, setStatus] = useState<LoadStatus>('idle');
    const [error, setError] = useState<string>('');

    // useRef<AbortController | null> — в «коробочке» либо контроллер, либо ничего
    const controllerRef = useRef<AbortController | null>(null);

    async function loadExamples(): Promise<void> {
        controllerRef.current?.abort();

        const controller = new AbortController();
        controllerRef.current = controller;

        setStatus('loading');
        setError('');

        try {
            const response = await fetch(API_URL, { signal: controller.signal });

            if (!response.ok) {
                throw new Error(`сервер ответил ${response.status}`);
            }

            // response.json() возвращает any — приводим к unknown и проверяем сами.
            // Так мы не доверяем данным из сети «на слово».
            const data: unknown = await response.json();

            if (!Array.isArray(data)) {
                throw new Error('неожиданный формат ответа');
            }

            const todos = data as ApiTodo[];

            const imported: Task[] = todos.map((item) => ({
                id: `api-${item.id}`,
                title: item.title,
                done: item.completed,
            }));

            onImport(imported);
            setStatus('idle');
        } catch (err) {
            if (err instanceof Error && err.name === 'AbortError') return;

            setError(err instanceof Error ? err.message : 'неизвестная ошибка');
            setStatus('error');
        }
    }

    useEffect(() => {
        return () => {
            controllerRef.current?.abort();
        };
    }, []);

    return (
        <section className="import">
            <button
                type="button"
                className="import-button"
                onClick={loadExamples}
                disabled={status === 'loading'}
            >
                {status === 'loading'
                    ? 'Загружаем…'
                    : 'Загрузить примеры с сервера'}
            </button>

            {status === 'error' && (
                <p className="error">
                    Не удалось загрузить: {error}.{' '}
                    <button type="button" className="link" onClick={loadExamples}>
                        Повторить
                    </button>
                </p>
            )}

            <p className="hint">
                Данные приходят с jsonplaceholder.typicode.com — учебного API.
            </p>
        </section>
    );
}

export default ImportPanel;
