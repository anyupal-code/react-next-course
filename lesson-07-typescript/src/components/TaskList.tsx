import TaskItem from './TaskItem';
import type { Task } from '../types';

interface TaskListProps {
    tasks: Task[];
    onToggle: (id: string) => void;
    onRemove: (id: string) => void;
}

function TaskList({ tasks, onToggle, onRemove }: TaskListProps) {
    if (tasks.length === 0) {
        return <p className="empty">Список пуст — отдыхаем 🎉</p>;
    }

    return (
        <ul className="task-list">
            {tasks.map((task) => (
                <TaskItem
                    key={task.id}
                    task={task}
                    onToggle={onToggle}
                    onRemove={onRemove}
                />
            ))}
        </ul>
    );
}

export default TaskList;
