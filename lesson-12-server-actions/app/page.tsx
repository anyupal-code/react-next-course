import Link from 'next/link';

export default function HomePage() {
    return (
        <main className="page">
            <header>
                <p className="badge">Урок 12 · Server Actions</p>
                <h1>Меняем данные на сервере</h1>
                <p className="lead">
                    Раньше, чтобы сохранить задачу, нужно было отправить{' '}
                    <code>fetch</code> из браузера. Теперь функция помечается{' '}
                    <code>&apos;use server&apos;</code>, и её можно передать в{' '}
                    <code>&lt;form action=&#123;...&#125;&gt;</code> напрямую.
                </p>
            </header>

            <div className="cards">
                <Link className="card-link" href="/tasks">
                    <span>
                        <strong>Трекер задач</strong>
                        <br />
                        <span className="muted">
                            добавление с валидацией, отметка и удаление — всё
                            на сервере
                        </span>
                    </span>
                    <span className="arrow">→</span>
                </Link>

                <Link className="card-link" href="/tasks/optimistic">
                    <span>
                        <strong>useOptimistic</strong>
                        <br />
                        <span className="muted">
                            задача появляется мгновенно, до ответа сервера
                        </span>
                    </span>
                    <span className="arrow">→</span>
                </Link>
            </div>

            <section className="panel">
                <h2>Что происходит при отправке формы</h2>
                <ol className="list">
                    <li>
                        Браузер отправляет POST-запрос на текущий маршрут — без
                        вашего <code>fetch</code>.
                    </li>
                    <li>
                        Next находит серверное действие по идентификатору и
                        выполняет его в Node.js.
                    </li>
                    <li>
                        Действие меняет данные и вызывает{' '}
                        <code>revalidatePath</code>.
                    </li>
                    <li>
                        Next пересобирает затронутые серверные компоненты и
                        присылает обновлённое дерево — список обновляется.
                    </li>
                </ol>
            </section>

            <section className="panel">
                <h2>Чем это лучше ручного fetch</h2>
                <ul className="list">
                    <li>
                        Нет API-эндпоинта: функция живёт рядом со страницей и
                        типизирована.
                    </li>
                    <li>
                        Секреты и валидация — только на сервере, клиенту они не
                        видны.
                    </li>
                    <li>
                        Формы работают даже без JavaScript в браузере
                        (progressive enhancement).
                    </li>
                    <li>
                        Состояния «отправляется / ошибка» дают хуки{' '}
                        <code>useFormStatus</code>, <code>useActionState</code>.
                    </li>
                </ul>
            </section>
        </main>
    );
}
