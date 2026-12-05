import type { Metadata } from 'next';
import Link from 'next/link';
import NavLink from './components/NavLink';
import './globals.css';

export const metadata: Metadata = {
    title: {
        default: 'Урок 9. App Router',
        template: '%s — Урок 9. App Router',
    },
    description:
        'Файловый роутинг Next.js: вложенные маршруты, динамические сегменты, Link и вложенные layout',
};

// Корневой layout оборачивает ВСЕ страницы приложения.
// Навигация и подвал остаются на месте при переходах — перерисовывается только содержимое.
export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="ru">
            <body>
                <header className="topbar">
                    <Link href="/" className="brand">
                        Трекер задач
                    </Link>

                    <nav className="nav">
                        <NavLink href="/" exact>
                            Главная
                        </NavLink>
                        <NavLink href="/tasks">Задачи</NavLink>
                        <NavLink href="/about">О курсе</NavLink>
                    </nav>
                </header>

                <div className="content">{children}</div>

                <footer className="footer">
                    <p>
                        Урок 9 · App Router: файлы вместо конфигурации
                        маршрутов
                    </p>
                </footer>
            </body>
        </html>
    );
}
