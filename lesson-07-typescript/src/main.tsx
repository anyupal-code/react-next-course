import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

// getElementById возвращает HTMLElement | null.
// В strict-режиме TypeScript не даст передать null в createRoot,
// поэтому проверяем существование контейнера явно.
const container = document.getElementById('root');

if (!container) {
    throw new Error('В index.html не найден <div id="root">');
}

createRoot(container).render(
    <StrictMode>
        <App />
    </StrictMode>
);
