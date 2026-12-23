import Link from 'next/link';
import { filterProducts, filterUrl, PER_PAGE, valuesOf, type Filters } from '@/lib/catalogue';
import type { Shop } from '@/lib/shop';
import { WaLink } from './bits';
import { Shopfront } from './filters';
import { ProductCard } from './product-card';

const pairs = (v: string[]): [string, string][] => v.map((x) => [x, x]);

export function Listing({ shop, filters: f }: { shop: Shop; filters: Filters }) {
  const found = filterProducts(shop, f);
  const pages = Math.max(1, Math.ceil(found.length / PER_PAGE));
  const page = Math.min(f.page, pages);
  const shown = found.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const used = new Set(shop.products.flatMap((p) => p.categories));

  const soon = !!f.cat && !used.has(shop.categories.find((c) => c.slug === f.cat)?.id ?? '');

  const count = !found.length
    ? 'No perfumes found'
    : pages > 1
      ? `Showing ${(page - 1) * PER_PAGE + 1}–${(page - 1) * PER_PAGE + shown.length} of ${found.length}`
      : `${found.length} ${found.length === 1 ? 'perfume' : 'perfumes'}`;

  return (
    <Shopfront
      filters={f} count={count}
      options={[
        { key: 'cat', label: 'Category', values: shop.categories.filter((c) => used.has(c.id) || c.slug === f.cat).map((c) => [c.slug, c.name]) },
        { key: 'brand', label: 'Brand', values: pairs(valuesOf(shop.products, 'brand')) },
        { key: 'gender', label: 'Gender', values: pairs(valuesOf(shop.products, 'gender')) },
        { key: 'family', label: 'Fragrance type', values: pairs(valuesOf(shop.products, 'family')) },
        { key: 'conc', label: 'Concentration', values: pairs(valuesOf(shop.products, 'concentration')) },
      ]}
    >
      {shown.length ? (
        <ul className="products">{shown.map((p) => <ProductCard key={p.id} product={p} settings={shop.settings} />)}</ul>
      ) : (
        <div className="qp-empty">
          <h2>{shop.products.length && !soon ? 'No perfumes match these filters' : 'Coming soon'}</h2>
          <p>{shop.products.length && !soon ? 'Try removing a filter, or ask us on WhatsApp and we will help you find it.' : 'New perfumes are on their way. Message us to hear what is available today.'}</p>
          <div className="qp-empty__actions">
            <WaLink settings={shop.settings} className="qp-btn qp-btn--wa" label="Ask on WhatsApp" />
            {shop.products.length > 0 && <Link className="qp-btn qp-btn--outline" href="/shop">View all perfumes</Link>}
          </div>
        </div>
      )}
      {pages > 1 && (
        <nav className="qp-pages" aria-label="Pages">
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <Link key={n} href={filterUrl(f, { page: n })} aria-label={`Page ${n}`} aria-current={n === page ? 'page' : undefined}>{n}</Link>
          ))}
        </nav>
      )}
    </Shopfront>
  );
}
