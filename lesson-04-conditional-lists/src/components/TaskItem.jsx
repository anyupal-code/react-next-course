function TaskItem({ task, onToggle }) {
    // Тернарный оператор в className: выполненные задачи получают класс done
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
        </li>
    );
}

export default TaskItem;
