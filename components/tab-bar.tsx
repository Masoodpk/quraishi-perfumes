'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '@/lib/cart';
import { STORE_HOME } from '@/lib/site';
import { Icon } from './icon';

/** Phone navigation within thumb reach. Product and cart pages have their own order bar there instead. */
export function TabBar({ waHref }: { waHref: string }) {
  const path = usePathname();
  const count = (useCart() ?? []).reduce((n, l) => n + l.qty, 0);
  if (path.startsWith('/product/') || path === '/cart') return null;
  const shop = path === '/shop' || path.startsWith('/collections');
  return (
    <nav className="qp-tabbar" aria-label="Quick menu">
      <Link href={STORE_HOME} aria-current={path === STORE_HOME ? 'page' : undefined}><Icon name="home" size={22} />Home</Link>
      <Link href="/shop" aria-current={shop ? 'page' : undefined}><Icon name="bottle" size={22} />Shop</Link>
      <Link href={`${STORE_HOME}#find`}><Icon name="spark" size={22} />Find</Link>
      <Link href="/cart"><Icon name="bag" size={22} />Cart{count > 0 && <span className="qp-cart-count" aria-hidden="true">{count}</span>}</Link>
      <a href={waHref} target="_blank" rel="noopener"><Icon name="whatsapp" size={22} />WhatsApp</a>
    </nav>
  );
}
