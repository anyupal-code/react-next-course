// Все «словари» приложения в одном месте.
// Если завтра изменится структура задачи — править нужно только здесь,
// а TypeScript покажет все места, которые сломались.

// Литеральный union: строго три допустимых значения, а не любая строка
export type Filter = 'all' | 'active' | 'done';

// Интерфейс описывает форму объекта-задачи
export interface Task {
    id: string;
    title: string;
    done: boolean;
}

// Так выглядит задача на сервере (jsonplaceholder): другие поля и типы
export interface ApiTodo {
    userId: number;
    id: number;
    title: string;
    completed: boolean;
}

// Состояние загрузки — тоже набор допустимых строк
export type LoadStatus = 'idle' | 'loading' | 'error';
