import Link from 'next/link';
import { Logo, Socials, WaLink } from '@/components/bits';
import { Announce } from '@/components/announce';
import { Document, storeMetadata, storeViewport } from '@/components/document';
import { Header } from '@/components/header';
import { Icon } from '@/components/icon';
import { Photo } from '@/components/photo';
import { TabBar } from '@/components/tab-bar';
import { Toast } from '@/components/toast';
import { valuesOf } from '@/lib/catalogue';
import { safeUrl } from '@/lib/settings';
import { getShop } from '@/lib/shop';
import { SITE_NAME, STORE_HOME } from '@/lib/site';
import { waUrl } from '@/lib/whatsapp';

export const metadata = storeMetadata;
export const viewport = storeViewport;

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const { settings: s, categories, pages, products } = await getShop();
  const cats = categories.map((c) => ({ href: `/collections/${c.slug}`, label: c.name }));
  const scents = valuesOf(products, 'family').map((f) => ({ href: `/shop?family=${encodeURIComponent(f)}`, label: f }));
  const pick = products.find((p) => p.featured && p.images[0]) ?? products.find((p) => p.images[0]);
  const menu = [
    { href: '/shop?sort=new', label: 'New in' },
    ...(s.finder_heading ? [{ href: `${STORE_HOME}#find`, label: 'Find your scent' }] : []),
    ...(pages.some((p) => p.slug === 'about-us') ? [{ href: '/about-us', label: 'About' }] : []),
    { href: '/contact-us', label: 'Contact' },
  ];
  const number = s.wa_number.replace(/\D+/g, '');
  const announcements = [...new Set(s.announce_text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean))].slice(0, 5);
  const announceUrl = safeUrl(s.announce_url);

  return (
    <Document>
      <a className="qp-skip" href="#main">Skip to content</a>
      {announcements.length > 0 && <Announce lines={announcements} href={announceUrl} />}
      <Header
        menu={menu} categories={cats} scents={scents} logo={<Logo />} drawerLogo={<Logo link={false} />}
        pick={pick && (
          <Link className="qp-mega__pick" href={`/product/${pick.slug}`}>
            <span className="qp-arch"><Photo path={pick.images[0]} alt="" sizes="220px" /></span>
            <span><small>{pick.brand || 'Featured'}</small>{pick.name}</span>
          </Link>
        )}
        drawerFoot={<><WaLink settings={s} className="qp-btn qp-btn--wa qp-btn--block" /><Socials settings={s} /></>}
      />

      {children}

      <footer className="qp-footer">
        <div className="qp-container qp-footer__grid">
          <div className="qp-footer__brand">
            <Logo className="qp-footer__logo" />
            {s.footer_about && <p>{s.footer_about}</p>}
            <Socials settings={s} />
          </div>
          <nav className="qp-footer__col" aria-label="Shop">
            <h2 className="qp-footer__title">Shop</h2>
            <ul className="qp-footer__menu">
              <li><Link href="/shop">All perfumes</Link></li>
              {cats.map((c) => <li key={c.href}><Link href={c.href}>{c.label}</Link></li>)}
            </ul>
          </nav>
          <nav className="qp-footer__col" aria-label="Help">
            <h2 className="qp-footer__title">Help</h2>
            <ul className="qp-footer__menu">
              <li><Link href="/contact-us">Contact Us</Link></li>
              {pages.filter((p) => p.slug !== 'about-us').map((p) => <li key={p.slug}><Link href={`/${p.slug}`}>{p.title}</Link></li>)}
            </ul>
          </nav>
          {(number || s.phone || s.email || s.address || s.hours) && <div className="qp-footer__col">
            <h2 className="qp-footer__title">Contact</h2>
            <ul className="qp-contactlist">
              {number && <li><Icon name="whatsapp" size={18} /><a href={waUrl(number, s.wa_general)} target="_blank" rel="noopener">+{number}</a></li>}
              {s.phone && <li><Icon name="phone" size={18} /><a href={`tel:${s.phone.replace(/[^\d+]/g, '')}`}>{s.phone}</a></li>}
              {s.email && <li><Icon name="mail" size={18} /><a href={`mailto:${s.email}`}>{s.email}</a></li>}
              {s.address && <li><Icon name="pin" size={18} /><span className="qp-lines">{s.address}</span></li>}
              {s.hours && <li><Icon name="clock" size={18} /><span className="qp-lines">{s.hours}</span></li>}
            </ul>
          </div>}
        </div>
        <div className="qp-container qp-footer__base">
          <p>&copy; {new Date().getFullYear()} {SITE_NAME}. All rights reserved.</p>
          <p>Orders are placed and confirmed on WhatsApp.</p>
        </div>
      </footer>

      <TabBar waHref={waUrl(number, s.wa_general)} />
      <a className="qp-float" href={waUrl(number, s.wa_general)} target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp"><Icon name="whatsapp" size={28} /></a>
      <Toast />
    </Document>
  );
}
