import { useState } from 'react';

function Counter() {
    // useState возвращает пару: [текущее значение, функция-сеттер]
    const [count, setCount] = useState(0);

    return (
        <section className="counter">
            <h1>{count}</h1>

            <div className="buttons">
                <button onClick={() => setCount(count - 1)}>−1</button>
                <button onClick={() => setCount(count + 1)}>+1</button>
                <button className="reset" onClick={() => setCount(0)}>
                    Сброс
                </button>
            </div>

            {/* Функциональное обновление: безопасно, когда новое значение зависит от предыдущего */}
            <button className="bonus" onClick={() => setCount((prev) => prev + 5)}>
                +5 через функцию
            </button>
        </section>
    );
}

export default Counter;
