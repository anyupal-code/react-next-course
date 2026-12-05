import type { Metadata } from 'next';
import Link from 'next/link';

// Метаданные страницы. Шаблон из корневого layout добавит суффикс,
// поэтому в <title> попадёт «О курсе — Урок 9. App Router».
export const metadata: Metadata = {
    title: 'О курсе',
};

export default function AboutPage() {
    return (
        <main className="page">
            <h1>О курсе</h1>
            <p className="lead">
                Это статическая страница: маршрут <code>/about</code> создан
                файлом <code>app/about/page.tsx</code>. Ничего дополнительно
                регистрировать не нужно — ни роутера, ни конфигурации.
            </p>

            <section className="panel">
                <h2>Что мы уже прошли</h2>
                <ol className="list">
                    <li>HTML и JS: почему появился компонентный подход</li>
                    <li>React: компоненты, JSX, props, состояние</li>
                    <li>Списки, формы, эффекты, загрузка данных</li>
                    <li>TypeScript в React</li>
                    <li>Next.js: серверный рендеринг и структура проекта</li>
                    <li>
                        <strong>Сейчас:</strong> файловый роутинг App Router
                    </li>
                </ol>
            </section>

            <section className="panel">
                <h2>Что дальше</h2>
                <ul className="list">
                    <li>Серверные компоненты (RSC) — урок 10</li>
                    <li>Загрузка данных и кэширование — урок 11</li>
                    <li>Server Actions — урок 12</li>
                    <li>Tailwind, инструменты, итоговый проект</li>
                </ul>
            </section>

            <p>
                <Link href="/tasks" className="text-link">
                    Перейти к задачам →
                </Link>
            </p>
        </main>
    );
}
