import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Минимальная конфигурация Vite: один плагин — поддержка JSX/React
export default defineConfig({
    plugins: [react()],
});
