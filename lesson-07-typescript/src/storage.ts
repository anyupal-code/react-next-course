import type { Task } from './types';

const STORAGE_KEY = 'react-course-tasks-v1';

/**
 * Возвращаемый тип указан явно: Task[] ИЛИ null.
 * Благодаря этому в App.tsx нельзя случайно обратиться к результату,
 * не проверив его на null.
 */
export function loadTasks(): Task[] | null {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;

        // JSON.parse возвращает any — приводим к unknown, чтобы потом осознанно проверить
        const parsed: unknown = JSON.parse(raw);

        if (!Array.isArray(parsed)) return null;

        return parsed as Task[];
    } catch (error) {
        console.warn('Не удалось прочитать задачи из localStorage:', error);
        return null;
    }
}

export function saveTasks(tasks: Task[]): void {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
        console.warn('Не удалось сохранить задачи:', error);
    }
}
