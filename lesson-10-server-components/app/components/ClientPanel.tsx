'use client';

import { useState, type ReactNode } from 'react';

interface ClientPanelProps {
    title: string;
    children: ReactNode;
}

// Клиентский компонент-обёртка. Он НЕ рендерит серверный код сам —
// он получает готовый результат через children.
// Это главный приём композиции: интерактивная оболочка + серверное содержимое.
export default function ClientPanel({ title, children }: ClientPanelProps) {
    const [clicks, setClicks] = useState(0);

    return (
        <div className="client-panel">
            <p className="tag">Клиентский компонент</p>
            <h3>{title}</h3>

            {/* Содержимое пришло с сервера уже готовым HTML */}
            <div className="server-slot">{children}</div>

            <button
                type="button"
                className="button"
                onClick={() => setClicks((c) => c + 1)}
            >
                Кликов: {clicks}
            </button>
        </div>
    );
}
