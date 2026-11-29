import TaskItem from './TaskItem.jsx';

function TaskList({ tasks, onToggle }) {
    // Ранний return: если задач нет — вместо пустого списка показываем заглушку
    if (tasks.length === 0) {
        return <p className="empty">Список пуст — отдыхаем 🎉</p>;
    }

    return (
        <ul className="task-list">
            {/* map превращает массив данных в массив JSX-элементов */}
            {tasks.map((task) => (
                <TaskItem key={task.id} task={task} onToggle={onToggle} />
            ))}
        </ul>
    );
}

export default TaskList;
