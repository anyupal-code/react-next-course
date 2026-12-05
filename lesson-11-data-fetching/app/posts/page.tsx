import type { Metadata } from 'next';
import Link from 'next/link';
import { getPosts } from '../lib/api';

export const metadata: Metadata = {
    title: 'Посты',
};

// Страница серверная и асинхронная: fetch выполняется до отдачи HTML.
export default async function PostsPage() {
    const startedAt = Date.now();
    const posts = await getPosts(8);
    const elapsed = Date.now() - startedAt;

    return (
        <main className="page">
            <header>
                <h1>Посты</h1>
                <p className="lead">
                    Данные получены на сервере за <strong>{elapsed} мс</strong>{' '}
                    (включая искусственную задержку 700 мс). Запросов к
                    jsonplaceholder из браузера нет — проверьте Network.
                </p>
            </header>

            <ul className="post-list">
                {posts.map((post) => (
                    <li key={post.id} className="post-item">
                        <Link href={`/posts/${post.id}`} className="post-link">
                            <span className="post-title">{post.title}</span>
                            <span className="post-meta">#{post.id}</span>
                        </Link>
                    </li>
                ))}
            </ul>

            <p className="note">
                Пока список грузится (задержка 700 мс сделана специально),
                Next показывает <code>app/posts/loading.tsx</code> — это и есть
                Suspense для целого сегмента маршрута.
            </p>
        </main>
    );
}
