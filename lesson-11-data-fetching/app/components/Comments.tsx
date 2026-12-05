import { getComments } from '../lib/api';

// Серверный компонент, который «доезжает» отдельно от страницы:
// он обёрнут в <Suspense> на странице поста.
export default async function Comments({ postId }: { postId: string }) {
    const comments = await getComments(postId);
    const visible = comments.slice(0, 5);

    if (visible.length === 0) {
        return <p className="empty">Комментариев пока нет</p>;
    }

    return (
        <ul className="comment-list">
            {visible.map((comment) => (
                <li key={comment.id} className="comment">
                    <p className="comment-author">
                        {comment.name}{' '}
                        <span className="muted">{comment.email}</span>
                    </p>
                    <p className="comment-body">{comment.body}</p>
                </li>
            ))}
        </ul>
    );
}
