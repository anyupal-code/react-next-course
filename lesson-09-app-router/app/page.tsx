import Link from 'next/link';
import RandomTaskButton from './components/RandomTaskButton';

export default function HomePage() {
    return (
        <main className="page">
            <h1>Маршруты — это файлы 📁</h1>
            <p className="lead">
                В App Router нет отдельного файла с конфигурацией маршрутов.
                Структура папок в <code>app/</code> и есть карта приложения.
            </p>

            <pre className="tree">
{`app/
├── layout.tsx          → общая обёртка: навигация, подвал
├── page.tsx            → /
├── not-found.tsx       → страница 404
├── about/
│   └── page.tsx        → /about
└── tasks/
    ├── layout.tsx      → обёртка ТОЛЬКО для /tasks и вложенных
    ├── page.tsx        → /tasks
    └── [id]/
        └── page.tsx    → /tasks/:id  ← динамический сегмент`}
            </pre>

            <h2>Попробуйте переходы</h2>
            <div className="cards">
                <Link className="card-link" href="/tasks">
                    Список задач <span className="arrow">→</span>
                </Link>
                <Link className="card-link" href="/tasks/3">
                    Задача №3 (динамический маршрут) <span className="arrow">→</span>
                </Link>
                <Link className="card-link" href="/tasks/999">
                    Несуществующая задача (страница 404) <span className="arrow">→</span>
                </Link>
                <Link className="card-link" href="/about">
                    О курсе <span className="arrow">→</span>
                </Link>
            </div>

            <RandomTaskButton />

            <p className="note">
                Все ссылки выше — компонент <code>Link</code> из{' '}
                <code>next/link</code>: переход происходит без полной
                перезагрузки страницы. Кнопка использует{' '}
                <code>useRouter().push()</code> — программную навигацию.
                Обратите внимание: при переходах шапка и подвал не мигают —
                они в общем <code>layout.tsx</code>.
            </p>
        </main>
    );
}
