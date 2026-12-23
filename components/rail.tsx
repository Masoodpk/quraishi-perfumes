'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { Icon } from './icon';

/** A row that swipes on phones and has arrows on desktop when there is more to see. */
export function Rail({ children, label }: { children: React.ReactNode; label: string }) {
  const track = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: true });

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const check = () => setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    check();
    el.addEventListener('scroll', check, { passive: true });
    const size = new ResizeObserver(check);
    size.observe(el);
    return () => {
      el.removeEventListener('scroll', check);
      size.disconnect();
    };
  }, []);

  const go = (d: number) => track.current?.scrollBy({ left: d * track.current.clientWidth * 0.8, behavior: 'smooth' });
  return (
    <div className="qp-railbox">
      <ul className="products qp-rail" ref={track}>{children}</ul>
      {!(edge.start && edge.end) && (
        <div className="qp-railbox__nav">
          <button type="button" className="qp-round" disabled={edge.start} aria-label={`Previous ${label}`} onClick={() => go(-1)}><Icon name="left" /></button>
          <button type="button" className="qp-round" disabled={edge.end} aria-label={`More ${label}`} onClick={() => go(1)}><Icon name="right" /></button>
        </div>
      )}
    </div>
  );
}

export type Tab = { key: string; label: string; panel: React.ReactNode };

/** One row of perfumes with tabs, instead of a separate row for every collection. */
export function Tabs({ tabs, label }: { tabs: Tab[]; label: string }) {
  const [on, setOn] = useState(tabs[0].key);
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  if (tabs.length === 1) return tabs[0].panel;

  const onKey = (e: React.KeyboardEvent) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const i = (tabs.findIndex((t) => t.key === on) + d + tabs.length) % tabs.length;
    setOn(tabs[i].key);
    (list.current?.children[i] as HTMLElement | undefined)?.focus();
  };
  return (
    <>
      <div className="qp-tabs" role="tablist" aria-label={label} ref={list} onKeyDown={onKey}>
        {tabs.map((t) => (
          <button key={t.key} type="button" role="tab" id={`${id}-t-${t.key}`} aria-controls={`${id}-p-${t.key}`} aria-selected={t.key === on} tabIndex={t.key === on ? 0 : -1} onClick={() => setOn(t.key)}>{t.label}</button>
        ))}
      </div>
      {tabs.map((t) => (
        <div key={t.key} role="tabpanel" id={`${id}-p-${t.key}`} aria-labelledby={`${id}-t-${t.key}`} hidden={t.key !== on} className="qp-tabpanel">{t.panel}</div>
      ))}
    </>
  );
}
