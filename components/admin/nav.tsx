'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const TABS = [['/admin', 'Perfumes'], ['/admin/categories', 'Categories'], ['/admin/settings', 'Settings'], ['/admin/pages', 'Pages'], ['/admin/subscribers', 'Emails'], ['/admin/account', 'Account']];

export function AdminNav() {
  const path = usePathname();
  const on = (href: string) => (href === '/admin' ? path === href || path.startsWith('/admin/products') : path.startsWith(href));
  return (
    <nav className="ad-nav" aria-label="Admin">
      {TABS.map(([href, label]) => <Link key={href} href={href} aria-current={on(href) ? 'page' : undefined}>{label}</Link>)}
    </nav>
  );
}
