import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
    title: 'Урок 11. Загрузка данных и кэширование',
    description:
        'Запросы к API из серверных компонентов, streaming, loading.tsx и режимы кэширования fetch',
};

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
                        Урок 11 · Данные
                    </Link>
                    <nav className="nav">
                        <Link href="/posts" className="nav-link">
                            Посты
                        </Link>
                        <Link href="/cache-demo" className="nav-link">
                            Кэш
                        </Link>
                    </nav>
                </header>

                <div className="content">{children}</div>
            </body>
        </html>
    );
}
