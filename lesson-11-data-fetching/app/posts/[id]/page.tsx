import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import Comments from '../../components/Comments';
import { getPost } from '../../lib/api';

interface PostPageProps {
    params: Promise<{ id: string }>;
}

export async function generateMetadata({
    params,
}: PostPageProps): Promise<Metadata> {
    const { id } = await params;
    const post = await getPost(id);

    return { title: post ? post.title.slice(0, 50) : 'Пост не найден' };
}

export default async function PostPage({ params }: PostPageProps) {
    const { id } = await params;

    // Первый запрос ждём сразу: без поста страницу показывать бессмысленно
    const post = await getPost(id);

    if (!post) notFound();

    const renderedAt = new Date().toLocaleTimeString('ru-RU');

    return (
        <main className="page">
            <p className="breadcrumbs">
                <Link href="/posts" className="text-link">
                    ← Все посты
                </Link>
            </p>

            <article className="panel">
                <h1>{post.title}</h1>
                <p>{post.body}</p>
                <p className="note">
                    Пост получен сервером и отрисован в {renderedAt}. Этот текст
                    есть в исходном HTML (Ctrl+U).
                </p>
            </article>

            <h2>Комментарии</h2>
            <p className="note">
                Комментарии запрашиваются отдельно и «доезжают» позже: пока их
                нет, вместо них показывается fallback из <code>Suspense</code>.
            </p>

            {/* Запрос комментариев НЕ блокирует отдачу страницы: сначала приходит
                HTML с fallback, потом Next стримит остаток. */}
            <Suspense
                fallback={
                    <p className="loading-note">
                        Загружаем комментарии… (это fallback)
                    </p>
                }
            >
                <Comments postId={id} />
            </Suspense>
        </main>
    );
}
