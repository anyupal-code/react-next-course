// Работа с localStorage вынесена в отдельный модуль:
// компоненту не нужно знать, КАК хранятся данные, ему нужны только «прочитать» и «сохранить».

// Версия в ключе: если завтра формат задачи изменится, старые данные не сломают приложение
const STORAGE_KEY = 'react-course-tasks-v1';

/**
 * Читает задачи из localStorage.
 * Возвращает массив задач или null, если данных нет/они повреждены.
 */
export function loadTasks() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;

        const parsed = JSON.parse(raw);

        // защищаемся от мусора: в хранилище могло попасть что угодно
        if (!Array.isArray(parsed)) return null;

        return parsed;
    } catch (error) {
        // Например, браузер запретил доступ (приватный режим) или JSON битый
        console.warn('Не удалось прочитать задачи из localStorage:', error);
        return null;
    }
}

/**
 * Сохраняет задачи в localStorage.
 */
export function saveTasks(tasks) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
        // чаще всего — переполнение квоты (~5 МБ)
        console.warn('Не удалось сохранить задачи:', error);
    }
}
