'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useCart } from '@/lib/cart';
import { Icon } from './icon';

type Item = { href: string; label: string };
type Props = { menu: Item[]; logo: React.ReactNode; drawerLogo: React.ReactNode; drawerFoot: React.ReactNode };

export function Header({ menu, logo, drawerLogo, drawerFoot }: Props) {
  const [open, setOpen] = useState<'nav' | 'search' | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const path = usePathname();
  const router = useRouter();
  const count = (useCart() ?? []).reduce((n, l) => n + l.qty, 0);

  const close = (refocus = true) => {
    setOpen(null);
    if (refocus) trigger.current?.focus();
  };
  const toggle = (name: 'nav' | 'search') => (e: React.MouseEvent<HTMLButtonElement>) => {
    trigger.current = e.currentTarget;
    setOpen(open === name ? null : name);
  };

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
    const q = String(new FormData(e.currentTarget).get('q') ?? '').trim();
    setOpen(null);
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  };

  return (
    <>
      <header className="qp-header">
        <div className="qp-container qp-header__bar">
          <button className="qp-iconbtn qp-header__menu" type="button" aria-expanded={open === 'nav'} aria-label="Open menu" onClick={toggle('nav')}>
            <Icon name="menu" size={24} />
          </button>
          <div className="qp-logo">{logo}</div>
          <nav className="qp-nav" aria-label="Main menu">
            <ul className="qp-menu">
              {menu.map((m) => (
                <li key={m.href}><Link href={m.href} aria-current={path === m.href ? 'page' : undefined}>{m.label}</Link></li>
              ))}
            </ul>
          </nav>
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
        {open === 'search' && (
          <div className="qp-search">
            <div className="qp-container">
              <form role="search" action="/shop" className="qp-search__form" onSubmit={search}>
                <label className="screen-reader-text" htmlFor="qp-search-input">Search perfumes</label>
                <Icon name="search" />
                <input id="qp-search-input" type="search" name="q" placeholder="Search perfumes, brands, notes…" autoFocus />
                <button type="submit" className="qp-btn qp-btn--dark qp-btn--sm">Search</button>
              </form>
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
                {menu.map((m) => <li key={m.href}><Link href={m.href} onClick={() => close(false)}>{m.label}</Link></li>)}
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
