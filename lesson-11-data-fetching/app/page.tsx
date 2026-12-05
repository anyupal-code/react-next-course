import Link from 'next/link';

export default function HomePage() {
    return (
        <main className="page">
            <header>
                <p className="badge">Урок 11 · Загрузка данных</p>
                <h1>Данные приходят с сервера</h1>
                <p className="lead">
                    В уроках 6 мы грузили данные в браузере через{' '}
                    <code>useEffect</code> + <code>fetch</code>. В Next.js
                    серверному компоненту достаточно быть{' '}
                    <code>async</code> и написать <code>await</code> — запрос
                    уйдёт с сервера, а в браузер приедет готовый HTML.
                </p>
            </header>

            <div className="cards">
                <Link className="card-link" href="/posts">
                    <span>
                        <strong>Список постов</strong>
                        <br />
                        <span className="muted">
                            fetch на сервере + <code>loading.tsx</code>
                        </span>
                    </span>
                    <span className="arrow">→</span>
                </Link>

                <Link className="card-link" href="/posts/1">
                    <span>
                        <strong>Пост и комментарии</strong>
                        <br />
                        <span className="muted">
                            <code>Suspense</code> + streaming: комментарии
                            доезжают позже
                        </span>
                    </span>
                    <span className="arrow">→</span>
                </Link>

                <Link className="card-link" href="/cache-demo">
                    <span>
                        <strong>Режимы кэша</strong>
                        <br />
                        <span className="muted">
                            <code>no-store</code>, <code>revalidate</code>,{' '}
                            <code>force-cache</code> — разница во времени
                        </span>
                    </span>
                    <span className="arrow">→</span>
                </Link>
            </div>

            <section className="panel">
                <h2>Три вещи, которые стоит запомнить</h2>
                <ol className="list">
                    <li>
                        Компонент с <code>await</code> — серверный, в браузер не
                        уходит.
                    </li>
                    <li>
                        Пока данные грузятся, пользователь видит{' '}
                        <code>loading.tsx</code> или <code>fallback</code> из{' '}
                        <code>Suspense</code>.
                    </li>
                    <li>
                        Кэш задаётся опциями <code>fetch</code>. В Next 15+
                        запросы по умолчанию <strong>не кэшируются</strong>.
                    </li>
                </ol>
            </section>
        </main>
    );
}
