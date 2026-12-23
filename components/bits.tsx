import Link from 'next/link';
import type { Settings } from '@/lib/settings';
import { safeUrl } from '@/lib/settings';
import { maxPrice, minPrice, rupees, sizePrice } from '@/lib/pricing';
import type { Size } from '@/lib/types';
import { waUrl } from '@/lib/whatsapp';
import { Icon } from './icon';

export function Logo({ className = '', link = true }: { className?: string; link?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  const img = <img className="qp-logo__img" src="/brand/logo.png" alt="Quraishi Perfumes" width={900} height={295} decoding="async" />;
  return link ? <Link href="/" className={`qp-logo__link ${className}`}>{img}</Link> : img;
}

export function WaLink({ settings, className, label = 'Chat on WhatsApp', size = 20 }: { settings: Settings; className: string; label?: string; size?: number }) {
  return (
    <a className={className} href={waUrl(settings.wa_number, settings.wa_general)} target="_blank" rel="noopener">
      <Icon name="whatsapp" size={size} />
      <span>{label}</span>
    </a>
  );
}

export function Socials({ settings }: { settings: Settings }) {
  const links = (['instagram', 'facebook', 'youtube'] as const).filter((n) => safeUrl(settings[n]));
  if (!links.length) return null;
  return (
    <ul className="qp-social">
      {links.map((n) => (
        <li key={n}>
          <a href={safeUrl(settings[n])} target="_blank" rel="noopener" aria-label={n[0].toUpperCase() + n.slice(1)}><Icon name={n} /></a>
        </li>
      ))}
    </ul>
  );
}

export function SectionHead({ eyebrow, title, href, label = 'View all' }: { eyebrow: string; title: string; href?: string; label?: string }) {
  return (
    <div className="qp-head">
      <div>
        <p className="qp-eyebrow">{eyebrow}</p>
        <h2 className="qp-head__title">{title}</h2>
      </div>
      {href && <Link className="qp-link" href={href}>{label} <Icon name="arrow" size={16} /></Link>}
    </div>
  );
}

/** Price of one size, or the range over several sizes. */
export function Price({ sizes }: { sizes: Size[] }) {
  if (!sizes.length) return null;
  const lo = minPrice({ sizes });
  const hi = maxPrice({ sizes });
  if (lo !== hi) return <>{rupees(lo)} – {rupees(hi)}</>;
  const sale = sizes.find((s) => s.sale_price !== null && sizePrice(s) === lo);
  if (!sale) return <>{rupees(lo)}</>;
  return (
    <>
      <del><span className="screen-reader-text">Original price: </span>{rupees(sale.price)}</del>{' '}
      <ins><span className="screen-reader-text">Current price: </span>{rupees(lo)}</ins>
    </>
  );
}

export function Breadcrumb({ items }: { items: [string, string?][] }) {
  return (
    <nav className="qp-breadcrumb" aria-label="Breadcrumb">
      <Link href="/">Home</Link>
      {items.map(([name, href]) => (
        <span key={name} style={{ display: 'contents' }}>
          <span aria-hidden="true">/</span>
          {href ? <Link href={href}>{name}</Link> : <span aria-current="page">{name}</span>}
        </span>
      ))}
    </nav>
  );
}

/** Structured data for search engines. "<" is escaped so text can never close the script tag. */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}

/** Plain text with "## headings" and "- lists". No HTML is ever interpreted. */
export function RichText({ text }: { text: string }) {
  const blocks = text.replace(/\r\n?/g, '\n').split(/\n{2,}|\n(?=## )|(?<=^## .*)\n/m).map((b) => b.trim()).filter(Boolean);
  return blocks.map((b, i) => {
    if (b.startsWith('## ')) return <h2 key={i}>{b.slice(3)}</h2>;
    const lines = b.split('\n');
    if (lines.every((l) => /^[-•] /.test(l))) return <ul key={i}>{lines.map((l, j) => <li key={j}>{l.slice(2)}</li>)}</ul>;
    return <p key={i} style={{ whiteSpace: 'pre-line' }}>{b}</p>;
  });
}
