'use client';
import { useEffect, useRef, useState } from 'react';

const SECONDS = 7;

/** Full-width opening slides. Stops while the visitor is on it, when paused, or when their device asks for less motion. */
export function Hero({ slides }: { slides: { key: string; label: string; content: React.ReactNode }[] }) {
  const [at, setAt] = useState(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const many = slides.length > 1;
  const running = many && !paused && !held;

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) setPaused(true);
  }, []);
  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => setAt((i) => (i + 1) % slides.length), SECONDS * 1000);
    return () => clearTimeout(t);
  }, [at, running, slides.length]);

  const step = (d: number) => setAt((i) => (i + d + slides.length) % slides.length);

  return (
    <section
      className={`qp-hero${running ? ' is-running' : ''}`} aria-label="Highlights" aria-roledescription={many ? 'carousel' : undefined}
      onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}
      onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
      onTouchEnd={(e) => {
        const from = touch.current;
        touch.current = null;
        if (!from || !many) return;
        const dx = e.changedTouches[0].clientX - from.x;
        const dy = e.changedTouches[0].clientY - from.y;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
      }}
    >
      <div className="qp-hero__stage">
        {slides.map((s, i) => (
          <div key={s.key} className={`qp-slide${i === at ? ' is-on' : ''}`} inert={i !== at} role={many ? 'group' : undefined} aria-label={many ? `${i + 1} of ${slides.length}: ${s.label}` : undefined}>
            {s.content}
          </div>
        ))}
      </div>
      {many && (
        <div className="qp-container qp-hero__nav">
          {slides.map((s, i) => (
            <button key={s.key} type="button" aria-label={`Show ${s.label}`} aria-current={i === at ? 'true' : undefined} onClick={() => setAt(i)}><i /></button>
          ))}
          <button type="button" className="qp-hero__pause" aria-label={paused ? 'Play slides' : 'Pause slides'} onClick={() => setPaused(!paused)}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">{paused ? <path d="M3 1.500 12 7l-9 5.500Z" /> : <path d="M3 2h2.500v10H3zM8.500 2H11v10H8.500z" />}</svg>
          </button>
        </div>
      )}
    </section>
  );
}
