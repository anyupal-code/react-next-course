import type { Metadata } from 'next';
import './globals.css';

// Метаданные страницы: Next сам вставит их в <head>.
// Поисковики и соцсети увидят title/description в готовом HTML.
export const metadata: Metadata = {
    title: 'Урок 8. Введение в Next.js',
    description:
        'Первый проект на Next.js: структура App Router, серверные и клиентские компоненты',
};

// layout.tsx — общая «рамка» для всех страниц приложения.
// Он обязателен: без него Next не знает, как обернуть страницу.
export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="ru">
            <body>{children}</body>
        </html>
    );
}
