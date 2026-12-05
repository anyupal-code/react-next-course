// Автоматическая заглушка для сегмента /posts.
// Next оборачивает page.tsx в <Suspense fallback={<PostsLoading />}> сам.
export default function PostsLoading() {
    return (
        <main className="page">
            <h1>Посты</h1>
            <p className="loading-note">Загружаем посты…</p>

            <ul className="post-list">
                {Array.from({ length: 5 }).map((_, index) => (
                    <li key={index} className="post-item skeleton" />
                ))}
            </ul>
        </main>
    );
}
