import type { Metadata } from 'next';
import Link from 'next/link';
import RefreshButton from '../components/RefreshButton';

export const metadata: Metadata = {
    title: 'Режимы кэша',
};

const BASE = 'https://jsonplaceholder.typicode.com';

interface Measurement {
    ms: number;
    count: number;
}

async function measure(init: RequestInit): Promise<Measurement> {
    const startedAt = Date.now();
    const response = await fetch(`${BASE}/posts?_limit=5`, init);
    const data: unknown = await response.json();

    return {
        ms: Date.now() - startedAt,
        count: Array.isArray(data) ? data.length : 0,
    };
}

const MODES = [
    {
        key: 'no-store',
        title: 'no-store',
        code: `fetch(url, { cache: 'no-store' })`,
        meaning:
            'Без кэша: каждый запрос уходит в сеть. Данные всегда свежие, страница становится динамической.',
    },
    {
        key: 'revalidate',
        title: 'revalidate: 60',
        code: `fetch(url, { next: { revalidate: 60 } })`,
        meaning:
            'Кэш с обновлением раз в 60 секунд: первый запрос идёт в сеть, следующие 60 секунд отдаются из кэша.',
    },
    {
        key: 'force-cache',
        title: 'force-cache',
        code: `fetch(url, { cache: 'force-cache' })`,
        meaning:
            'Кэшировать всегда: после первого запроса данные берутся из кэша и не меняются до пересборки/ручной очистки.',
    },
] as const;

export default async function CacheDemoPage() {
    const renderedAt = new Date().toLocaleTimeString('ru-RU');

    // Три запроса выполняются параллельно — иначе замеры влияли бы друг на друга
    const [fresh, cached, revalidated] = await Promise.all([
        measure({ cache: 'no-store' }),
        measure({ cache: 'force-cache' }),
        measure({ next: { revalidate: 60 } }),
    ]);

    const results: Record<string, Measurement> = {
        'no-store': fresh,
        revalidate: revalidated,
        'force-cache': cached,
    };

    return (
        <main className="page">
            <h1>Режимы кэша</h1>
            <p className="lead">
                Один и тот же запрос, три стратегии. Страница отрисована
                в {renderedAt}. Нажмите «Перезапросить страницу» несколько раз и
                сравните время.
            </p>

            <RefreshButton />

            <div className="cache-grid">
                {MODES.map((mode) => {
                    const result = results[mode.key];

                    return (
                        <section key={mode.key} className="panel cache-card">
                            <h2>{mode.title}</h2>
                            <pre className="code-block">{mode.code}</pre>
                            <p className="cache-ms">
                                {result.ms} <span className="muted">мс</span>
                            </p>
                            <p className="note">получено записей: {result.count}</p>
                            <p className="note">{mode.meaning}</p>
                        </section>
                    );
                })}
            </div>

            <section className="panel">
                <h2>Что меняется между «свежими» и «кэшированными» запросами</h2>
                <ul className="list">
                    <li>
                        <code>no-store</code> всегда показывает реальное сетевое
                        время (десятки–сотни миллисекунд).
                    </li>
                    <li>
                        <code>revalidate</code> и <code>force-cache</code> после
                        первого запроса отдают данные почти мгновенно — из памяти
                        сервера.
                    </li>
                    <li>
                        Пустой кэш бывает после перезапуска dev-сервера или{' '}
                        <code>rm -rf .next</code>.
                    </li>
                </ul>
                <p className="note">
                    Исходный код: <code>app/cache-demo/page.tsx</code>. В
                    production-сборке режим страницы виден в выводе{' '}
                    <code>npm run build</code>: <code>ƒ (Dynamic)</code> — если
                    в странице есть динамический запрос.
                </p>
            </section>

            <p className="note">
                Рядом по смыслу: <Link href="/posts" className="text-link">список постов</Link>{' '}
                и <Link href="/posts/1" className="text-link">пост с комментариями</Link>.
            </p>
        </main>
    );
}
