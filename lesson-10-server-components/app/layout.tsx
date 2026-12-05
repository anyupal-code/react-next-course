import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
    title: 'Урок 10. Серверные компоненты (RSC)',
    description:
        'Чем серверные компоненты отличаются от клиентских, что попадает в бандл браузера и как передавать данные через границу',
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
                        Урок 10 · RSC
                    </Link>
                    <nav className="nav">
                        <a
                            className="nav-link"
                            href="https://react.dev/reference/rsc/server-components"
                            target="_blank"
                            rel="noreferrer"
                        >
                            Документация React ↗
                        </a>
                    </nav>
                </header>

                <div className="content">{children}</div>

                <footer className="footer">
                    <p>
                        Серая рамка — серверный компонент, синяя — клиентский.
                    </p>
                </footer>
            </body>
        </html>
    );
}
