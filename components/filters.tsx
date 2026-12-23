'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { activeCount, filterUrl, readFilters, SORTS, type Filters, type Sort } from '@/lib/catalogue';
import { Icon } from './icon';

type Options = { key: 'cat' | 'brand' | 'gender' | 'family' | 'conc'; label: string; values: [string, string][] }[];

const fromForm = (form: HTMLFormElement) =>
  readFilters(Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, String(v)])));

/** Side panel on desktop, bottom sheet on phones. Still works as a plain form without JavaScript. */
export function Shopfront({ filters: f, options, count, children }: { filters: Filters; options: Options; count: string; children: React.ReactNode }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const active = activeCount(f);

  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    document.documentElement.classList.add('qp-lock');
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.classList.remove('qp-lock');
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="qp-shop">
      <aside className={`qp-filters${open ? ' is-open' : ''}`} aria-label="Filter perfumes">
        <div className="qp-filters__top">
          <h2>Filter</h2>
          <button className="qp-iconbtn" type="button" ref={closeBtn} aria-label="Close filters" onClick={close}><Icon name="close" size={22} /></button>
        </div>
        <form
          key={filterUrl(f, { page: f.page })} action="/shop"
          onSubmit={(e) => {
            e.preventDefault();
            setOpen(false);
            router.push(filterUrl(fromForm(e.currentTarget)));
          }}
        >
          <div className="qp-field">
            <label htmlFor="f-q">Search</label>
            <input id="f-q" type="search" name="q" defaultValue={f.q} placeholder="Perfume name" />
          </div>
          {options.filter((o) => o.values.length).map((o) => (
            <div className="qp-field" key={o.key}>
              <label htmlFor={`f-${o.key}`}>{o.label}</label>
              <select id={`f-${o.key}`} name={o.key} defaultValue={f[o.key]}>
                <option value="">All</option>
                {o.values.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
              </select>
            </div>
          ))}
          <fieldset className="qp-field">
            <legend>Price (₹)</legend>
            <div className="qp-field__pair">
              <input type="number" inputMode="numeric" min={0} name="min" defaultValue={f.min} placeholder="Min" aria-label="Minimum price" />
              <span aria-hidden="true">–</span>
              <input type="number" inputMode="numeric" min={0} name="max" defaultValue={f.max} placeholder="Max" aria-label="Maximum price" />
            </div>
          </fieldset>
          <div className="qp-field qp-field--checks">
            <label><input type="checkbox" name="sale" value="1" defaultChecked={!!f.sale} /> On sale</label>
            <label><input type="checkbox" name="featured" value="1" defaultChecked={!!f.featured} /> Featured</label>
          </div>
          <input type="hidden" name="sort" value={f.sort} readOnly />
          <div className="qp-filters__actions">
            <button type="submit" className="qp-btn qp-btn--dark qp-btn--block">Show perfumes</button>
            {active > 0 && <Link className="qp-link qp-link--plain" href="/shop" onClick={() => setOpen(false)}>Clear all filters</Link>}
          </div>
        </form>
      </aside>
      <button className="qp-filters__scrim" type="button" tabIndex={-1} aria-hidden="true" onClick={close} />

      <div className="qp-shop__main">
        <div className="qp-toolbar">
          <button className="qp-btn qp-btn--outline qp-btn--sm qp-toolbar__filter" type="button" ref={trigger} aria-expanded={open} onClick={() => setOpen(true)}>
            <Icon name="filter" size={18} /><span>Filter</span>
            {active > 0 && <span className="qp-toolbar__badge"><span className="screen-reader-text">Active filters: </span>{active}</span>}
          </button>
          <div className="qp-toolbar__count" role="status">{count}</div>
          <div className="qp-toolbar__sort">
            <select aria-label="Sort by" value={f.sort} onChange={(e) => router.push(filterUrl(f, { sort: e.target.value as Sort }))}>
              {Object.entries(SORTS).map(([v, label]) => <option key={v} value={v}>{label}</option>)}
            </select>
          </div>
          <nav className="qp-chips" aria-label="Sort by">
            {Object.entries(SORTS).map(([v, label]) => (
              <Link key={v} className={`qp-chip${f.sort === v ? ' is-on' : ''}`} aria-current={f.sort === v ? 'true' : undefined} href={filterUrl(f, { sort: v as Sort })}>{label}</Link>
            ))}
          </nav>
        </div>
        {children}
      </div>
    </div>
  );
}
