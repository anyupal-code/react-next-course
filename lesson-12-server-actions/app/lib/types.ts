// Общие типы. Файл НЕ серверный: его можно импортировать и в клиентские компоненты.
export interface Task {
    id: string;
    title: string;
    done: boolean;
}
