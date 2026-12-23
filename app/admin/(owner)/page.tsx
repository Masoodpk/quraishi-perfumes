import Link from 'next/link';
import { Price } from '@/components/bits';
import { Photo } from '@/components/photo';
import { getOwnerShop } from '@/lib/admin-shop';
import { productInStock } from '@/lib/pricing';

export default async function Perfumes({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { q = '', saved, deleted } = await searchParams;
  const { products, settings } = await getOwnerShop();
  const list = products.filter((p) => `${p.name} ${p.brand}`.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <>
      {saved && <p className="ad-msg is-ok" role="status">Saved. The website is updated.</p>}
      {deleted && <p className="ad-msg is-ok" role="status">Perfume deleted.</p>}
      {!settings.wa_number && (
        <p className="ad-msg is-bad">Customers cannot reach you yet. <Link href="/admin/settings">Add your WhatsApp number in Settings</Link>.</p>
      )}
      <div className="ad-head">
        <h1>Perfumes <small>{products.length}</small></h1>
        <Link className="qp-btn qp-btn--dark" href="/admin/products/new">Add perfume</Link>
      </div>
      {products.length > 8 && (
        <form className="ad-search"><input type="search" name="q" defaultValue={q} placeholder="Find a perfume" aria-label="Find a perfume" /><button className="qp-btn qp-btn--outline qp-btn--sm">Find</button></form>
      )}
      {list.length ? (
        <ul className="ad-list">
          {list.map((p) => (
            <li key={p.id}>
              <Link href={`/admin/products/${p.id}`}>
                <span className="ad-list__photo"><Photo path={p.images[0]} alt="" sizes="64px" /></span>
                <span className="ad-list__main"><strong>{p.name}</strong><span><Price sizes={p.sizes} /> · {p.sizes.map((s) => s.label).filter(Boolean).join(', ') || 'One size'}</span></span>
                <span className="ad-list__tags">
                  {!p.published && <em>Hidden</em>}
                  {!productInStock(p) && <em className="is-out">Sold out</em>}
                  {p.featured && <em>Featured</em>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="ad-empty">{products.length ? 'No perfume with that name.' : 'No perfumes yet. Tap “Add perfume” to add the first one.'}</p>
      )}
    </>
  );
}
