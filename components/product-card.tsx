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
import { Rail } from './rail';

export function ProductCard({ product: p, settings }: { product: Product; settings: Settings }) {
  const href = `/product/${p.slug}`;
  const available = productInStock(p);
  const off = discount(p);
  const scent = [p.family, p.concentration].filter(Boolean).join(' · ');
  return (
    <li className="qp-card">
      <Link className="qp-card__media" href={href} tabIndex={-1} aria-hidden="true">
        <Photo path={p.images[0]} alt="" sizes="(min-width: 1100px) 300px, (min-width: 700px) 33vw, 50vw" />
        {p.images[1] && <Photo path={p.images[1]} alt="" className="qp-card__second" sizes="(min-width: 1100px) 300px, 33vw" />}
        <span className="qp-card__badges">
          {!available ? <span className="qp-badge qp-badge--muted">Sold out</span> : off > 0 && <span className="qp-badge qp-badge--sale">-{off}%</span>}
        </span>
      </Link>
      <div className="qp-card__body">
        {p.brand && <p className="qp-card__brand">{p.brand}</p>}
        <h3 className="qp-card__title"><Link className="qp-card__link" href={href}>{p.name}</Link></h3>
        {scent && <p className="qp-card__scent">{scent}</p>}
        <div className="qp-card__foot">
          <p className="qp-card__price"><Price sizes={p.sizes} /></p>
          {available && <AddButton product={p.id} sizes={p.sizes} name={p.name} />}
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

/** `ask` fills the row with a way into "find your scent" while the shop is still small. */
export function ProductRail({ products, settings, ask }: { products: Product[]; settings: Settings; ask?: string }) {
  return (
    <Rail label="perfumes">
      {products.map((p) => <ProductCard key={p.id} product={p} settings={settings} />)}
      {ask && products.length < 4 && <li><a className="qp-ask" href="#find"><strong>{ask}</strong><span>Three questions <Icon name="arrow" size={16} /></span></a></li>}
    </Rail>
  );
}
