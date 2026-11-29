import { useState } from 'react';

// Компонент формы. Он НЕ знает про список задач:
// он только собирает текст и сообщает наверх через onAdd.
function TaskForm({ onAdd }) {
    // Локальное состояние: то, что нужно только здесь — текст в поле и сообщение об ошибке
    const [title, setTitle] = useState('');
    const [error, setError] = useState('');

    function handleSubmit(event) {
        // Без этого браузер отправит форму на сервер и перезагрузит страницу
        event.preventDefault();

        const trimmed = title.trim();

        if (trimmed.length < 3) {
            setError('Название должно содержать хотя бы 3 символа');
            return;
        }

        onAdd(trimmed); // отдаём данные наверх — в App, где живёт список
        setTitle(''); // очищаем поле
        setError('');
    }

    function handleChange(event) {
        setTitle(event.target.value);
        // Пользователь начал исправлять — убираем старую ошибку
        if (error) setError('');
    }

    return (
        <form className="task-form" onSubmit={handleSubmit}>
            <input
                type="text"
                value={title}
                onChange={handleChange}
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
