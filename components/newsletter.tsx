'use client';
import { useActionState } from 'react';
import { subscribe } from '@/app/(shop)/actions';

export function Newsletter() {
  const [state, action, pending] = useActionState(subscribe, null);
  return (
    <form className="qp-news__form" action={action}>
      <label className="screen-reader-text" htmlFor="news-email">Email address</label>
      <input id="news-email" type="email" name="email" required maxLength={254} autoComplete="email" placeholder="Your email address" />
      <input className="screen-reader-text" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button className="qp-btn qp-btn--gold" type="submit" disabled={pending}>{pending ? 'Joining…' : 'Join'}</button>
      <p className="qp-news__msg" role="status">{state?.message}</p>
    </form>
  );
}
