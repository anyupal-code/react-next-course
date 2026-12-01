import { useState, type ChangeEvent, type FormEvent } from 'react';

// Описание props: что компонент получает и какие данные отдаёт наверх
interface TaskFormProps {
    onAdd: (title: string) => void;
}

function TaskForm({ onAdd }: TaskFormProps) {
    const [title, setTitle] = useState<string>('');
    const [error, setError] = useState<string>('');

    // FormEvent<HTMLFormElement> — тип события отправки формы
    function handleSubmit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();

        const trimmed = title.trim();

        if (trimmed.length < 3) {
            setError('Название должно содержать хотя бы 3 символа');
            return;
        }

        onAdd(trimmed);
        setTitle('');
        setError('');
    }

    // ChangeEvent<HTMLInputElement> — событие ввода в <input>
    // value у event.target имеет тип string — TypeScript это знает
    function handleChange(event: ChangeEvent<HTMLInputElement>): void {
        setTitle(event.target.value);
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
