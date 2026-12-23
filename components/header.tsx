'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useCart } from '@/lib/cart';
import { imageUrl } from '@/lib/images';
import { rupees } from '@/lib/pricing';
import { Icon } from './icon';

type Item = { href: string; label: string };
type Hit = { slug: string; name: string; brand: string; image: string; price: number; text: string };
type Props = { menu: Item[]; categories: Item[]; scents: Item[]; pick: React.ReactNode; logo: React.ReactNode; drawerLogo: React.ReactNode; drawerFoot: React.ReactNode };

export function Header({ menu, categories, scents, pick, logo, drawerLogo, drawerFoot }: Props) {
  const [open, setOpen] = useState<'nav' | 'search' | 'shop' | null>(null);
  const [index, setIndex] = useState<Hit[]>([]);
  const [q, setQ] = useState('');
  const trigger = useRef<HTMLButtonElement | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const path = usePathname();
  const router = useRouter();
  const count = (useCart() ?? []).reduce((n, l) => n + l.qty, 0);

  const close = (refocus = true) => {
    setOpen(null);
    if (refocus) trigger.current?.focus();
  };
  const toggle = (name: 'nav' | 'search' | 'shop') => (e: React.MouseEvent<HTMLButtonElement>) => {
    trigger.current = e.currentTarget;
    setOpen(open === name ? null : name);
  };

  useEffect(() => {
    if (open !== 'search') return;
    setQ('');
    // Typing still works without this list: Enter opens the full results page.
    fetch('/search.json').then((r) => (r.ok ? r.json() : [])).then(setIndex).catch(() => {});
  }, [open]);

  // Moving to another page closes whatever was open.
  useEffect(() => setOpen(null), [path]);

  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = words.length ? index.filter((p) => words.every((w) => p.text.includes(w))) : [];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(null);
        trigger.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    if (open === 'nav') {
      document.documentElement.classList.add('qp-lock');
      closeBtn.current?.focus();
    }
    return () => {
      document.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('qp-lock');
    };
  }, [open]);

  const search = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const text = q.trim();
    setOpen(null);
    router.push(text ? `/shop?q=${encodeURIComponent(text)}` : '/shop');
  };

  return (
    <>
      <header className="qp-header" onMouseLeave={() => open === 'shop' && setOpen(null)}>
        <div className="qp-container qp-header__bar">
          <button className="qp-iconbtn qp-header__menu" type="button" aria-expanded={open === 'nav'} aria-label="Open menu" onClick={toggle('nav')}>
            <Icon name="menu" size={24} />
          </button>
          <nav className="qp-nav" aria-label="Main menu">
            <ul className="qp-menu">
              <li>
                <button type="button" aria-expanded={open === 'shop'} aria-controls="qp-mega"
                  // A mouse already opened it by pointing, so only the keyboard toggles.
                  onClick={(e) => (e.detail === 0 ? toggle('shop')(e) : setOpen('shop'))} onMouseEnter={(e) => { trigger.current = e.currentTarget; setOpen('shop'); }}>
                  Fragrances <Icon name="down" size={14} />
                </button>
              </li>
              {menu.map((m) => (
                <li key={m.href} onMouseEnter={() => open === 'shop' && setOpen(null)}><Link href={m.href} aria-current={path === m.href ? 'page' : undefined}>{m.label}</Link></li>
              ))}
            </ul>
          </nav>
          <div className="qp-logo">{logo}</div>
          <div className="qp-header__tools">
            <button className="qp-iconbtn" type="button" aria-expanded={open === 'search'} aria-label="Search perfumes" onClick={toggle('search')}>
              <Icon name="search" size={22} />
            </button>
            <Link className="qp-iconbtn" href="/cart" aria-label={count ? `View cart, ${count} ${count === 1 ? 'item' : 'items'}` : 'View cart'}>
              <Icon name="bag" size={22} />
              {count > 0 && <span className="qp-cart-count" aria-hidden="true">{count}</span>}
            </Link>
          </div>
        </div>
        {open === 'shop' && (
          <div className="qp-mega" id="qp-mega">
            <div className="qp-container qp-mega__grid">
              <div>
                <p>Collections</p>
                <ul>
                  <li><Link href="/shop" onClick={() => close(false)}>All perfumes</Link></li>
                  {categories.map((c) => <li key={c.href}><Link href={c.href} onClick={() => close(false)}>{c.label}</Link></li>)}
                </ul>
              </div>
              {scents.length > 0 && (
                <div>
                  <p>By scent</p>
                  <ul>{scents.map((c) => <li key={c.href}><Link href={c.href} onClick={() => close(false)}>{c.label}</Link></li>)}</ul>
                </div>
              )}
              {pick}
            </div>
          </div>
        )}
        {open === 'search' && (
          <div className="qp-search">
            <div className="qp-container">
              <form role="search" action="/shop" className="qp-search__form" onSubmit={search}>
                <label className="screen-reader-text" htmlFor="qp-search-input">Search perfumes</label>
                <Icon name="search" />
                <input id="qp-search-input" type="search" name="q" placeholder="Search perfumes, brands, notes…" autoFocus autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} />
                <button type="submit" className="qp-btn qp-btn--gold qp-btn--sm">Search</button>
              </form>
              {words.length > 0 && index.length > 0 && (
                <div className="qp-hits">
                  <p role="status">{hits.length ? `${hits.length} ${hits.length === 1 ? 'perfume' : 'perfumes'}` : 'No perfumes found. Try a brand, or a note like rose.'}</p>
                  <ul>
                    {hits.slice(0, 5).map((p) => (
                      <li key={p.slug}>
                        <Link href={`/product/${p.slug}`} onClick={() => close(false)}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <span className="qp-thumb">{p.image && <img src={imageUrl(p.image, 600)} alt="" />}</span>
                          <span><strong>{p.name}</strong><small>{p.brand}</small></span>
                          <span>{rupees(p.price)}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {open === 'nav' && (
        <div className="qp-drawer">
          <div className="qp-drawer__panel" role="dialog" aria-modal="true" aria-label="Menu">
            <div className="qp-drawer__top">
              {drawerLogo}
              <button className="qp-iconbtn" type="button" ref={closeBtn} aria-label="Close menu" onClick={() => close()}>
                <Icon name="close" size={24} />
              </button>
            </div>
            <nav aria-label="Mobile menu">
              <ul className="qp-drawer__menu">
                {[{ href: '/shop', label: 'All perfumes' }, ...categories, ...menu].map((m) => <li key={m.href}><Link href={m.href} onClick={() => close(false)}>{m.label}</Link></li>)}
              </ul>
            </nav>
            <div className="qp-drawer__foot">{drawerFoot}</div>
          </div>
          <button className="qp-drawer__scrim" type="button" tabIndex={-1} aria-hidden="true" onClick={() => close()} />
        </div>
      )}
    </>
  );
}
