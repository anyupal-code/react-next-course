// Имитация базы данных: массив в памяти серверного процесса.
// Настоящая БД появится в итоговом проекте, для урока хватает и этого.
//
// Важно: 'server-only' гарантирует, что этот модуль нельзя импортировать
// в клиентский компонент — данные хранятся только на сервере.
import 'server-only';

import type { Task } from './types';

export type { Task };

let tasks: Task[] = [
    { id: '1', title: 'Понять, зачем нужны Server Actions', done: false },
    { id: '2', title: 'Сделать форму без fetch', done: false },
    { id: '3', title: 'Научиться revalidatePath', done: true },
    { id: '4', title: 'Попробовать useOptimistic', done: false },
];

export function listTasks(): Task[] {
    return [...tasks];
}

export function addTask(title: string): Task {
    const task: Task = {
        id: crypto.randomUUID(),
        title,
        done: false,
    };

    tasks = [task, ...tasks];
    return task;
}

export function toggleTask(id: string): void {
    tasks = tasks.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task
    );
}

export function deleteTask(id: string): void {
    tasks = tasks.filter((task) => task.id !== id);
}
