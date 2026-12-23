import Link from 'next/link';
import { discount, productInStock } from '@/lib/pricing';
import type { Settings } from '@/lib/settings';
import { siteUrl } from '@/lib/site';
import type { Product } from '@/lib/types';
import { defaultProductMessage, waUrl } from '@/lib/whatsapp';
import { AddButton } from './add-button';
import { Price } from './bits';
import { Icon } from './icon';
import { Photo } from './photo';

export function ProductCard({ product: p, settings }: { product: Product; settings: Settings }) {
  const href = `/product/${p.slug}`;
  const available = productInStock(p);
  const off = discount(p);
  return (
    <li className="qp-card">
      <Link className="qp-card__media" href={href} tabIndex={-1} aria-hidden="true">
        <Photo path={p.images[0]} alt="" sizes="(min-width: 1100px) 300px, (min-width: 700px) 33vw, 50vw" />
        <span className="qp-card__badges">
          {!available ? <span className="qp-badge qp-badge--muted">Sold out</span> : off > 0 && <span className="qp-badge qp-badge--sale">-{off}%</span>}
        </span>
      </Link>
      <div className="qp-card__body">
        {p.brand && <p className="qp-card__brand">{p.brand}</p>}
        <h3 className="qp-card__title"><Link className="qp-card__link" href={href}>{p.name}</Link></h3>
        <div className="qp-card__foot">
          <p className="qp-card__price"><Price sizes={p.sizes} /></p>
          {available && p.sizes.length === 1 && <AddButton product={p.id} size={p.sizes[0].id} stock={p.sizes[0].stock} name={p.name} />}
        </div>
        {settings.card_wa && available && (
          <a
            className="qp-btn qp-btn--wa qp-btn--sm qp-btn--block qp-card__wa" target="_blank" rel="noopener nofollow"
            href={waUrl(settings.wa_number, defaultProductMessage(p, settings.wa_greeting, siteUrl() + href))}
          >
            <Icon name="whatsapp" size={18} /><span>Order via WhatsApp</span>
          </a>
        )}
      </div>
    </li>
  );
}

export function ProductRail({ products, settings }: { products: Product[]; settings: Settings }) {
  return <ul className="products qp-rail">{products.map((p) => <ProductCard key={p.id} product={p} settings={settings} />)}</ul>;
}
