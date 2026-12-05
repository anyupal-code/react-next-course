import type { ReactNode } from 'react';

// Вложенный layout: оборачивает только /tasks и всё, что внутри
// (например, /tasks/1). На другие разделы он не влияет.
export default function TasksLayout({ children }: { children: ReactNode }) {
    return (
        <main className="page">
            <div className="section-head">
                <h1>Задачи</h1>
                <p className="section-sub">
                    Раздел <code>/tasks</code>. У него свой layout — этот
                    заголовок виден и на странице списка, и на странице
                    отдельной задачи.
                </p>
            </div>

            {children}
        </main>
    );
}
