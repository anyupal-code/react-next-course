// 'server-only' — не библиотека, а «замок»: если этот файл случайно импортируют
// в клиентский компонент, сборка упадёт с понятной ошибкой.
// Так секреты и серверная логика не утекают в браузер.
import 'server-only';

import { createHash, randomBytes } from 'node:crypto';

// Переменные окружения БЕЗ префикса NEXT_PUBLIC_ доступны только на сервере.
// В браузерный бандл они не попадают.
export const SECRET_TOKEN =
    process.env.APP_SECRET_TOKEN ?? 'demo-секрет-не-показывать-в-браузере';

/** Показываем только края строки — так секрет не попадёт на скриншот */
export function maskSecret(value: string): string {
    if (value.length <= 12) return '•'.repeat(value.length);
    return `${value.slice(0, 4)}…${value.slice(-4)}`;
}

/** Node-модуль node:crypto в браузере недоступен — только на сервере */
export function hashText(text: string): string {
    return createHash('sha256').update(text).digest('hex').slice(0, 16);
}

export function makeNonce(): string {
    return randomBytes(8).toString('hex');
}

export function serverFacts() {
    return {
        node: process.version,
        platform: process.platform,
        pid: process.pid,
        runtime: 'Node.js (сервер)',
    };
}
