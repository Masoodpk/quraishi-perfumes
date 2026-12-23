'use client';
import { startTransition, useActionState, useTransition } from 'react';
import type { Result } from '@/app/admin/actions';

/** A form with a save button and a message. Fields keep what was typed, also after an error. */
export function AdminForm({ action, button = 'Save', children, className }: {
  action: (state: Result, form: FormData) => Promise<Result>; button?: string; children: React.ReactNode; className?: string;
}) {
  const [state, run, pending] = useActionState(action, null);
  return (
    <form
      className={`ad-form ${className ?? ''}`} action={run}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => run(data));
      }}
    >
      {children}
      <div className="ad-form__end">
        <button className="qp-btn qp-btn--dark" type="submit" disabled={pending}>{pending ? 'Saving…' : button}</button>
        {state && !pending && <p className={`ad-msg ${state.ok ? 'is-ok' : 'is-bad'}`} role="status">{state.message}</p>}
      </div>
    </form>
  );
}

export function DeleteButton({ action, question, label = 'Delete' }: { action: () => Promise<Result>; question: string; label?: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button" className="ad-delete" disabled={pending}
      onClick={() => {
        if (!confirm(question)) return;
        start(async () => {
          const r = await action();
          if (r && !r.ok) alert(r.message);
        });
      }}
    >
      {pending ? 'Deleting…' : label}
    </button>
  );
}
