import { useEffect, useRef, useState } from 'react';

// Учебное API: отдаёт список задач. Реальный запрос к внешнему сервису.
const API_URL = 'https://jsonplaceholder.typicode.com/todos?_limit=5';

function ImportPanel({ onImport }) {
    // status: 'idle' | 'loading' | 'error' — три состояния загрузки данных
    const [status, setStatus] = useState('idle');
    const [error, setError] = useState('');

    // ref хранит объект AbortController, но НЕ вызывает перерисовок (в отличие от useState)
    const controllerRef = useRef(null);

    async function loadExamples() {
        // если предыдущий запрос ещё идёт — отменяем его, чтобы ответы не «перепутались»
        controllerRef.current?.abort();

        const controller = new AbortController();
        controllerRef.current = controller;

        setStatus('loading');
        setError('');

        try {
            const response = await fetch(API_URL, { signal: controller.signal });

            // fetch НЕ считает 404/500 ошибкой — проверяем сами
            if (!response.ok) {
                throw new Error(`сервер ответил ${response.status}`);
            }

            const data = await response.json();

            const imported = data.map((item) => ({
                id: `api-${item.id}`, // префикс, чтобы не пересечься с локальными задачами
                title: item.title,
                done: item.completed,
            }));

            onImport(imported);
            setStatus('idle');
        } catch (err) {
            // отмена — не ошибка, просто ничего не делаем
            if (err.name === 'AbortError') return;

            setError(err.message);
            setStatus('error');
        }
    }

    // cleanup: если компонент исчезнет со страницы, незавершённый запрос надо отменить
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
