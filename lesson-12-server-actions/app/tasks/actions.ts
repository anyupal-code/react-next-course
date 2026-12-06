// 'use server' в первой строке файла означает:
// КАЖДАЯ экспортируемая функция — серверное действие (Server Action).
// Next создаст для неё обработчик на сервере, а клиент получит только ссылку на него.
'use server';

import { revalidatePath } from 'next/cache';
import { addTask, deleteTask, toggleTask } from '../lib/store';

export interface FormState {
    error: string | null;
    ok: boolean;
}

/** Искусственная задержка, чтобы были видны pending-состояния (в реальном коде не нужна). */
async function simulateNetwork(ms = 600): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, ms));
}

/** Общая проверка названия задачи — выполняется ТОЛЬКО на сервере. */
function normalizeTitle(value: FormDataEntryValue | null): string {
    if (typeof value !== 'string') return '';
    return value.trim();
}

/**
 * Форма с валидацией (используется вместе с useActionState).
 * Первый аргумент — предыдущее состояние, второй — данные формы.
 */
export async function createTaskAction(
    _previousState: FormState,
    formData: FormData
): Promise<FormState> {
    const title = normalizeTitle(formData.get('title'));

    if (title.length < 3) {
        return { error: 'Название должно содержать хотя бы 3 символа', ok: false };
    }

    if (title.length > 80) {
        return { error: 'Слишком длинное название (максимум 80 символов)', ok: false };
    }

    await simulateNetwork();

    addTask(title);

    // Просим Next пересобрать серверные страницы, где показывается список
    revalidatePath('/tasks');
    revalidatePath('/tasks/optimistic');

    return { error: null, ok: true };
}

/** Форма задачи без валидации — так проще подписать оптимистичное обновление. */
export async function addTaskAction(formData: FormData): Promise<void> {
    const title = normalizeTitle(formData.get('title'));

    if (title.length < 3) return;

    await simulateNetwork();
    addTask(title);
    revalidatePath('/tasks');
    revalidatePath('/tasks/optimistic');
}

/**
 * Переключение задачи.
 * id приходит из .bind(null, task.id) — так серверное действие «запоминает» аргумент.
 */
export async function toggleTaskAction(id: string): Promise<void> {
    await simulateNetwork(300);
    toggleTask(id);
    revalidatePath('/tasks');
    revalidatePath('/tasks/optimistic');
}

/** Удаление задачи. */
export async function deleteTaskAction(id: string): Promise<void> {
    await simulateNetwork(300);
    deleteTask(id);
    revalidatePath('/tasks');
    revalidatePath('/tasks/optimistic');
}
