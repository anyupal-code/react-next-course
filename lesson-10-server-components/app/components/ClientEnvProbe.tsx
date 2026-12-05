'use client';

// Клиентский компонент. Здесь НЕТ доступа к серверным переменным окружения:
// Next подставляет в браузерный бандл только переменные с префиксом NEXT_PUBLIC_.
const secretFromEnv = process.env.APP_SECRET_TOKEN;

export default function ClientEnvProbe() {
    return (
        <div className="probe">
            <p>
                В браузере <code>process.env.APP_SECRET_TOKEN</code> равно:{' '}
                <strong className="bad">{String(secretFromEnv)}</strong>
            </p>
            <p className="note">
                <code>undefined</code> — это правильный результат: переменная
                окружения без префикса <code>NEXT_PUBLIC_</code> остаётся на
                сервере. Код <code>app/server/secrets.ts</code> вообще не
                попадает в клиентские файлы — см. раздел 5.
            </p>
        </div>
    );
}
