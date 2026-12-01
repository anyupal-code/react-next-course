import type { Task } from '../types';

// Явный тип: TypeScript проверит, что у каждой задачи есть id, title и done
export const initialTasks: Task[] = [
    { id: '1', title: 'Понять, зачем нужен TypeScript', done: true },
    { id: '2', title: 'Типизировать props компонента', done: false },
    { id: '3', title: 'Разобраться с useState<Task[]>', done: false },
    { id: '4', title: 'Типизировать события формы', done: false },
    { id: '5', title: 'Проверить данные с сервера', done: false },
];
