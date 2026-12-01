'use client';

// Директива 'use client' в первой строке файла делает компонент КЛИЕНТСКИМ:
// его код уходит в браузер, и здесь можно использовать useState, события и эффекты.

import { useState } from 'react';

export default function Counter() {
    const [count, setCount] = useState(0);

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
