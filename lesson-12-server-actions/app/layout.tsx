import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
    title: 'Урок 12. Server Actions',
    description:
        'Изменение данных на сервере без ручного fetch: Server Actions, revalidatePath, useActionState и useOptimistic',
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
                        Урок 12 · Server Actions
                    </Link>
                    <nav className="nav">
                        <Link href="/tasks" className="nav-link">
                            Задачи
                        </Link>
                        <Link href="/tasks/optimistic" className="nav-link">
                            Оптимистично
                        </Link>
                    </nav>
                </header>

                <div className="content">{children}</div>
            </body>
        </html>
    );
}
