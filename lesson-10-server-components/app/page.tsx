import ClientCounter from './components/ClientCounter';
import ClientEnvProbe from './components/ClientEnvProbe';
import ClientPanel from './components/ClientPanel';
import {
    SECRET_TOKEN,
    hashText,
    makeNonce,
    maskSecret,
    serverFacts,
} from './server/secrets';

// Страница должна собираться на каждый запрос, иначе nonce и хеш
// «застынут» после сборки. Подробно про это — урок 11.
export const dynamic = 'force-dynamic';

export default function HomePage() {
    const facts = serverFacts();
    const nonce = makeNonce();
    const hash = hashText(`секрет:${SECRET_TOKEN}:${nonce}`);

    return (
        <main className="page">
            <header className="head">
                <p className="badge">Урок 10 · React Server Components</p>
                <h1>Два вида компонентов</h1>
                <p className="lead">
                    По умолчанию компонент в Next.js — <strong>серверный</strong>:
                    он выполняется в Node.js и не попадает в JS-бандл браузера.
                    Клиентским он становится только с директивой{' '}
                    <code>&apos;use client&apos;</code>.
                </p>
            </header>

            <section className="compare">
                <table>
                    <thead>
                        <tr>
                            <th />
                            <th>Серверный (по умолчанию)</th>
                            <th>Клиентский (&apos;use client&apos;)</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Где выполняется</td>
                            <td>Node.js, на сервере</td>
                            <td>Сервер (первый HTML) + браузер</td>
                        </tr>
                        <tr>
                            <td>Попадает в JS-бандл</td>
                            <td className="good">Нет</td>
                            <td className="bad">Да</td>
                        </tr>
                        <tr>
                            <td>useState, useEffect, обработчики</td>
                            <td className="bad">Нельзя</td>
                            <td className="good">Можно</td>
                        </tr>
                        <tr>
                            <td>Секреты, база данных, файлы</td>
                            <td className="good">Можно</td>
                            <td className="bad">Нельзя</td>
                        </tr>
                        <tr>
                            <td>await прямо в компоненте</td>
                            <td className="good">Можно</td>
                            <td className="bad">Нельзя</td>
                        </tr>
                    </tbody>
                </table>
            </section>

            <section className="card server">
                <p className="tag">Серверный компонент</p>
                <h2>1. Кто и где выполняется</h2>
                <dl className="facts">
                    <div>
                        <dt>runtime</dt>
                        <dd>{facts.runtime}</dd>
                    </div>
                    <div>
                        <dt>Node.js</dt>
                        <dd>{facts.node}</dd>
                    </div>
                    <div>
                        <dt>platform</dt>
                        <dd>{facts.platform}</dd>
                    </div>
                    <div>
                        <dt>pid процесса</dt>
                        <dd>{facts.pid}</dd>
                    </div>
                </dl>
                <p className="note">
                    Ни одна из этих строк не вычисляется в браузере — в HTML
                    приходит уже готовый текст.
                </p>
            </section>

            <section className="card server">
                <p className="tag">Серверный компонент</p>
                <h2>2. Секрет остаётся на сервере</h2>
                <p>
                    Секрет из окружения: <code>{maskSecret(SECRET_TOKEN)}</code>{' '}
                    (длина {SECRET_TOKEN.length} символов)
                </p>
                <p>
                    Хеш от секрета и одноразового числа:{' '}
                    <code className="hash">{hash}</code>
                </p>
                <p className="note">
                    Посчитано через <code>node:crypto</code> — этот модуль
                    существует только в Node.js. В браузере его нет, поэтому
                    такой код физически не может выполняться на клиенте.
                </p>

                <ClientEnvProbe />
            </section>

            <section className="card client">
                <p className="tag client-tag">Клиентский компонент</p>
                <h2>3. Интерактивность — только здесь</h2>
                <p>
                    Состояние и обработчики событий живут в клиентском
                    компоненте: его код уходит в браузер и проходит гидратацию.
                </p>
                <ClientCounter initial={0} />
            </section>

            <section className="card server">
                <p className="tag">Серверный компонент</p>
                <h2>4. Композиция: серверное содержимое внутри клиентской оболочки</h2>
                <p>
                    Клиентский компонент может получить серверный результат через{' '}
                    <code>children</code>. Обратное — импортировать серверный
                    компонент внутрь клиентского — нельзя.
                </p>

                <ClientPanel title="Оболочка клиентская, данные серверные">
                    <p>
                        Это <strong>серверная</strong> разметка внутри клиентского
                        компонента. Одноразовое число:{' '}
                        <code>{nonce}</code>
                    </p>
                    <p className="note">
                        Обновите страницу — число изменится (страница
                        динамическая), но вычисляется оно на сервере.
                    </p>
                </ClientPanel>
            </section>

            <section className="card server">
                <p className="tag">Серверный компонент</p>
                <h2>5. Что попадает в бандл браузера</h2>
                <ul className="list">
                    <li>
                        Код <code>app/server/secrets.ts</code> (секреты,{' '}
                        <code>node:crypto</code>) — <strong>не попадает</strong>.
                    </li>
                    <li>
                        Разметка серверных компонентов — приходит готовым HTML, а
                        не JavaScript-кодом.
                    </li>
                    <li>
                        В бандл попадают только клиентские компоненты:{' '}
                        <code>ClientCounter</code>, <code>ClientEnvProbe</code>,{' '}
                        <code>ClientPanel</code> — и React для их гидратации.
                    </li>
                </ul>
                <p className="note">
                    Проверка в терминале (после <code>npm run build</code>):{' '}
                    <code>grep -rl createHash .next/static</code> ничего не
                    найдёт, а <code>grep -rl useState .next/static</code> —
                    найдёт. Клиентские чанки не содержат серверного кода.
                </p>
            </section>

            <section className="card">
                <p className="tag warn">Проверьте сами</p>
                <h2>6. Замок server-only</h2>
                <p>
                    В <code>app/server/secrets.ts</code> первая строка —{' '}
                    <code>import &apos;server-only&apos;</code>. Добавьте этот
                    импорт в <code>ClientEnvProbe.tsx</code> и сохраните файл:
                    dev-сервер вернёт ошибку и страница не отрисуется. Так
                    серверный код нельзя случайно утащить в браузер.
                </p>
                <pre className="code-block">
{`Error: You're importing a module that depends on "server-only" into a React Client Component module.
This API is only available in Server Components but one of its parents is marked with "use client".`}
                </pre>
                <p className="note">
                    Текст ошибки стоит запомнить: он сразу говорит, что
                    клиентский компонент полез за серверным кодом.
                </p>
            </section>
        </main>
    );
}
