function TaskItem({ task, onToggle, onRemove }) {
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
