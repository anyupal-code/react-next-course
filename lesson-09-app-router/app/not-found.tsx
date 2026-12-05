import Link from 'next/link';

// Этот файл показывается, когда вызвана notFound()
// или запрошен маршрут, которого нет.
export default function NotFound() {
    return (
        <main className="page center">
            <p className="code">404</p>
            <h1>Такой страницы нет</h1>
            <p className="lead">
                Мы вызвали <code>notFound()</code> (или запросили
                несуществующий маршрут) — Next показал этот файл и отдал статус
                404.
            </p>

            <div className="cards">
                <Link className="card-link" href="/">
                    На главную <span className="arrow">→</span>
                </Link>
                <Link className="card-link" href="/tasks">
                    К списку задач <span className="arrow">→</span>
                </Link>
            </div>
        </main>
    );
}
