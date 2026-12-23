'use client';
import { useEffect, useState } from 'react';

/** The bar at the very top: one message, or several that take turns. */
export function Announce({ lines, href }: { lines: string[]; href: string }) {
  const [at, setAt] = useState(0);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (lines.length < 2 || held || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setAt((i) => (i + 1) % lines.length), 4800);
    return () => clearInterval(t);
  }, [lines.length, held]);
  const text = lines.map((l, i) => <span key={l} className={i === at ? 'is-on' : ''} aria-hidden={i !== at}>{l}</span>);
  return (
    <div className="qp-announce" onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)}>
      {href ? <a href={href}>{text}</a> : <div>{text}</div>}
    </div>
  );
}
