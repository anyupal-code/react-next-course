import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

// Находим контейнер из index.html и говорим React: «отрисуй здесь <App />»
createRoot(document.getElementById('root')).render(
    <StrictMode>
        <App />
    </StrictMode>
);
