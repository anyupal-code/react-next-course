// «База данных» урока: обычный массив на сервере.
// На уроке 11 заменим его на настоящий запрос к API.
export interface Task {
    id: string;
    title: string;
    done: boolean;
    description: string;
}

export const tasks: Task[] = [
    {
        id: '1',
        title: 'Разобраться с App Router',
        done: true,
        description:
            'Понять, что маршрут создаётся файлом page.tsx, а общая обёртка — файлом layout.tsx.',
    },
    {
        id: '2',
        title: 'Сделать навигацию через Link',
        done: true,
        description:
            'Ссылки внутри приложения делаются компонентом Link: переход происходит без полной перезагрузки страницы.',
    },
    {
        id: '3',
        title: 'Добавить динамический маршрут',
        done: false,
        description:
            'Папка [id] в имени означает переменный сегмент: /tasks/1, /tasks/2 — одна страница для всех задач.',
    },
    {
        id: '4',
        title: 'Проверить страницу 404',
        done: false,
        description:
            'Функция notFound() из next/navigation показывает файл not-found.tsx и отдаёт статус 404.',
    },
    {
        id: '5',
        title: 'Настроить layout для раздела',
        done: false,
        description:
            'Вложенный layout.tsx действует только на свою папку и её подпапки — удобно для разделов приложения.',
    },
];

export function getTaskById(id: string): Task | undefined {
    return tasks.find((task) => task.id === id);
}
