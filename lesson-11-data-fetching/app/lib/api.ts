// Работа с внешним API. Всё это выполняется НА СЕРВЕРЕ:
// браузер запросов к jsonplaceholder не делает.

const BASE = 'https://jsonplaceholder.typicode.com';

export interface Post {
    userId: number;
    id: number;
    title: string;
    body: string;
}

export interface Comment {
    postId: number;
    id: number;
    name: string;
    email: string;
    body: string;
}

/**
 * Список постов.
 * cache: 'no-store' — всегда свежие данные, без кэша.
 */
export async function getPosts(limit = 8): Promise<Post[]> {
    // Искусственная задержка, чтобы был виден loading.tsx —
    // в реальном проекте её, конечно, не добавляют.
    await new Promise((resolve) => setTimeout(resolve, 700));

    const response = await fetch(`${BASE}/posts?_limit=${limit}`, {
        cache: 'no-store',
    });

    if (!response.ok) {
        throw new Error(`Не удалось загрузить посты: HTTP ${response.status}`);
    }

    return response.json();
}

/** Один пост. Отдаём null, если сервер ответил 404 — страница вызовет notFound(). */
export async function getPost(id: string): Promise<Post | null> {
    const response = await fetch(`${BASE}/posts/${id}`, {
        cache: 'no-store',
    });

    if (response.status === 404) return null;
    if (!response.ok) {
        throw new Error(`Не удалось загрузить пост: HTTP ${response.status}`);
    }

    return response.json();
}

/** Комментарии к посту — отдельный запрос (специально медленный, см. ниже). */
export async function getComments(postId: string): Promise<Comment[]> {
    // Искусственная задержка, чтобы было видно, как работает streaming:
    // комментарии «доезжают» позже, чем остальная страница.
    await new Promise((resolve) => setTimeout(resolve, 1200));

    const response = await fetch(`${BASE}/comments?postId=${postId}`, {
        cache: 'no-store',
    });

    if (!response.ok) {
        throw new Error(`Не удалось загрузить комментарии: HTTP ${response.status}`);
    }

    return response.json();
}
