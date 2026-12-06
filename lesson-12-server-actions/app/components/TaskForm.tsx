'use client';

import { useActionState, useEffect, useRef } from 'react';
import { createTaskAction, type FormState } from '../tasks/actions';
import SubmitButton from './SubmitButton';

const initialState: FormState = { error: null, ok: false };

export default function TaskForm() {
    // useActionState связывает серверное действие с формой и хранит его результат:
    // state — то, что вернула action; formAction — обработчик для <form action>;
    // isPending — идёт ли запрос (альтернатива useFormStatus).
    const [state, formAction, isPending] = useActionState(
        createTaskAction,
        initialState
    );

    const formRef = useRef<HTMLFormElement>(null);

    // После успешного добавления очищаем поле.
    useEffect(() => {
        if (state.ok) {
            formRef.current?.reset();
        }
    }, [state]);

    return (
        <form ref={formRef} action={formAction} className="task-form">
            <input
                type="text"
                name="title"
                placeholder="Что нужно сделать?"
                aria-label="Название новой задачи"
                autoComplete="off"
            />
            <SubmitButton pendingLabel="Добавляем…" />

            {state.error && (
                <p className="error" role="alert">
                    {state.error}
                </p>
            )}

            <p className="form-status">
                {isPending
                    ? 'Запрос ушёл на сервер…'
                    : state.ok
                      ? 'Добавлено (подтверждено сервером)'
                      : 'Валидация выполняется на сервере'}
            </p>
        </form>
    );
}
