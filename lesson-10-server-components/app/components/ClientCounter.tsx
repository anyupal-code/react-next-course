'use client';

import { useState } from 'react';

// Клиентский компонент: состояние и обработчики событий.
// Именно его код (и React для гидратации) попадает в JS-бандл браузера.
export default function ClientCounter({ initial = 0 }: { initial?: number }) {
    const [count, setCount] = useState(initial);

    return (
        <div className="counter">
            <button type="button" onClick={() => setCount((c) => c - 1)}>
                −1
            </button>
            <strong>{count}</strong>
            <button type="button" onClick={() => setCount((c) => c + 1)}>
                +1
            </button>
        </div>
    );
}
