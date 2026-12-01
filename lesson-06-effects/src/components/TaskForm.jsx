import { useState } from 'react';

function TaskForm({ onAdd }) {
    const [title, setTitle] = useState('');
    const [error, setError] = useState('');

    function handleSubmit(event) {
        event.preventDefault(); // иначе браузер перезагрузит страницу

        const trimmed = title.trim();

        if (trimmed.length < 3) {
            setError('Название должно содержать хотя бы 3 символа');
            return;
        }

        onAdd(trimmed);
        setTitle('');
        setError('');
    }

    return (
        <form className="task-form" onSubmit={handleSubmit}>
            <input
                type="text"
                value={title}
                onChange={(event) => {
                    setTitle(event.target.value);
                    if (error) setError('');
                }}
                placeholder="Что нужно сделать?"
                aria-label="Название новой задачи"
            />
            <button type="submit" disabled={title.trim().length < 3}>
                Добавить
            </button>

            {error && <p className="error">{error}</p>}
        </form>
    );
}

export default TaskForm;
