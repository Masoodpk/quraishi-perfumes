'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';

type Message = { text: string; cart?: boolean };
const EVENT = 'quraishi-toast';

export const toast = (text: string, cart = false) => window.dispatchEvent(new CustomEvent<Message>(EVENT, { detail: { text, cart } }));

export function Toast() {
  const [message, setMessage] = useState<Message | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const show = (e: Event) => {
      setMessage((e as CustomEvent<Message>).detail);
      clearTimeout(timer);
      timer = setTimeout(() => setMessage(null), 4200);
    };
    window.addEventListener(EVENT, show);
    return () => {
      window.removeEventListener(EVENT, show);
      clearTimeout(timer);
    };
  }, []);
  return (
    <div role="status" aria-live="polite">
      {message && (
        <div className="qp-toast is-on">
          {message.text}
          {message.cart && <Link href="/cart" onClick={() => setMessage(null)}>View cart</Link>}
        </div>
      )}
    </div>
  );
}
