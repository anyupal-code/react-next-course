import Counter from './counter';

// По умолчанию любой компонент в app/ — СЕРВЕРНЫЙ:
// он выполняется на сервере (Node.js) и в браузер уходит только результат.
export default function HomePage() {
    // Этот код НЕ попадает в браузер. Здесь можно было бы обратиться к базе данных,
    // прочитать файл или взять секретный ключ из переменных окружения.
    const serverTime = new Intl.DateTimeFormat('ru-RU', {
        dateStyle: 'short',
        timeStyle: 'medium',
    }).format(new Date());

    // Переменные окружения тоже доступны на сервере — в браузер они не попадают
    const mode =
        process.env.NODE_ENV === 'production'
            ? 'production (HTML собран заранее)'
            : 'dev (страница собирается на каждый запрос)';

    return (
        <main className="page">
            <header className="head">
                <p className="badge">Урок 8 · Next.js</p>
                <h1>Привет из Next.js 👋</h1>
                <p className="lead">
                    Это тот же React, что и в предыдущих уроках, но страницы
                    собираются <strong>на сервере</strong>, а в браузер приходит
                    готовый HTML — а не пустой <code>&lt;div id="root"&gt;</code>.
                </p>
            </header>

            <section className="card">
                <h2>1. Серверный компонент</h2>
                <p>
                    Время, когда сервер сформировал эту страницу:
                </p>
                <p className="time">{serverTime}</p>
                <p className="note">Режим: {mode}</p>
                <p className="note">
                    В режиме разработки время меняется при каждом обновлении
                    страницы. В production-сборке эта страница <strong>статическая</strong>:
                    её HTML сгенерирован один раз при сборке, поэтому время
                    «замирает». Как этим управлять — в уроке 11 про загрузку
                    данных и кэширование.
                </p>
            </section>

            <section className="card">
                <h2>2. Клиентский компонент</h2>
                <p>
                    Интерактивность (состояние, обработчики событий) возможна
                    только в браузере, поэтому этот компонент помечен{' '}
                    <code>&apos;use client&apos;</code>.
                </p>
                <Counter />
            </section>

            <section className="card">
                <h2>3. Как убедиться, что это серверный рендеринг</h2>
                <ol className="steps">
                    <li>
                        Нажмите <kbd>Ctrl</kbd> + <kbd>U</kbd> («Просмотр кода
                        страницы»).
                    </li>
                    <li>
                        Найдите в исходнике текст «Время, когда сервер
                        сформировал эту страницу» — он есть в HTML.
                    </li>
                    <li>
                        Откройте так же любой урок на Vite: там в HTML будет
                        только пустой <code>&lt;div id="root"&gt;</code>, а всё
                        остальное дорисует JavaScript.
                    </li>
                </ol>
                <p className="note">
                    Именно поэтому Next.js лучше подходит для сайтов, которые
                    должны индексироваться и быстро показывать контент.
                </p>
            </section>

            <footer className="foot">
                <p>
                    Файлы этого урока: <code>app/layout.tsx</code>,{' '}
                    <code>app/page.tsx</code>, <code>app/counter.tsx</code>.
                    Подробности — в <code>README.md</code>.
                </p>
            </footer>
        </main>
    );
}
