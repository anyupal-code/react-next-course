'use client';

import { useFormStatus } from 'react-dom';

// useFormStatus нельзя вызывать в том же компоненте, где лежит <form>:
// хук читает состояние БЛИЖАЙШЕЙ родительской формы.
export default function SubmitButton({ pendingLabel }: { pendingLabel: string }) {
    const { pending } = useFormStatus();

    return (
        <button type="submit" disabled={pending}>
            {pending ? pendingLabel : 'Добавить'}
        </button>
    );
}
