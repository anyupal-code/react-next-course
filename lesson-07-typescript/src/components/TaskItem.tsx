import type { Task } from '../types';

// Props описываем отдельным интерфейсом: его легко переиспользовать и расширять
interface TaskItemProps {
    task: Task;
    onToggle: (id: string) => void;
    onRemove: (id: string) => void;
}

function TaskItem({ task, onToggle, onRemove }: TaskItemProps) {
    return (
        <li className={task.done ? 'task done' : 'task'}>
            <label>
                <input
                    type="checkbox"
                    checked={task.done}
                    onChange={() => onToggle(task.id)}
                />
                <span>{task.title}</span>
            </label>

            <button
                className="delete"
                onClick={() => onRemove(task.id)}
                aria-label={`Удалить задачу: ${task.title}`}
                title="Удалить"
            >
                ✕
            </button>
        </li>
    );
}

export default TaskItem;
