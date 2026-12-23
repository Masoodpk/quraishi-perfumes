import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumb, JsonLd, RichText, SectionHead } from '@/components/bits';
import { BuyBox } from '@/components/buy-box';
import { Gallery } from '@/components/gallery';
import { ProductRail } from '@/components/product-card';
import { relatedTo } from '@/lib/catalogue';
import { imageUrl } from '@/lib/images';
import { discount, inStock, productInStock, sizePrice } from '@/lib/pricing';
import { getShop } from '@/lib/shop';
import { siteUrl } from '@/lib/site';
import { defaultProductMessage, waUrl } from '@/lib/whatsapp';

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getShop()).products.map((p) => ({ slug: p.slug }));
}

const find = async (slug: string) => (await getShop()).products.find((p) => p.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await find((await params).slug);
  if (!p) return {};
  const description = (p.summary || p.description || `${p.name} from Quraishi Perfumes. Order on WhatsApp.`).replace(/\s+/g, ' ').slice(0, 158);
  const images = p.images[0] ? [imageUrl(p.images[0], 1400)] : [{ url: '/brand/share.jpg', width: 1200, height: 630 }];
  return { title: p.name, description, alternates: { canonical: `/product/${p.slug}` }, openGraph: { title: p.name, description, url: `/product/${p.slug}`, images } };
}

export default async function ProductPage({ params }: Props) {
  const p = await find((await params).slug);
  if (!p) notFound();
  const shop = await getShop();
  const s = shop.settings;
  const url = `${siteUrl()}/product/${p.slug}`;
  const cat = shop.categories.find((c) => p.categories.includes(c.id));
  const off = discount(p);
  const { related, recommended } = relatedTo(shop, p);

  const facts = [
    ['Concentration', p.concentration], ['Gender', p.gender], ['Fragrance family', p.family],
    ['Size', p.sizes.length === 1 ? p.sizes[0].label : ''],
  ].filter(([, v]) => v);
  const notes = [['Top notes', p.top_notes], ['Middle notes', p.middle_notes], ['Base notes', p.base_notes]].filter(([, v]) => v);

  return (
    <main id="main" className="qp-main">
      <JsonLd
        data={{
          '@context': 'https://schema.org', '@type': 'Product', name: p.name, url,
          description: p.summary || p.description || undefined,
          image: p.images.length ? p.images.map((i) => imageUrl(i, 1400)) : undefined,
          brand: p.brand ? { '@type': 'Brand', name: p.brand } : undefined,
          offers: p.sizes.map((z) => ({
            '@type': 'Offer', name: z.label || undefined, price: sizePrice(z), priceCurrency: 'INR', url,
            availability: `https://schema.org/${inStock(z) ? 'InStock' : 'OutOfStock'}`,
          })),
        }}
      />
      <div className="qp-container">
        <div className="qp-product">
          <Breadcrumb items={[['Shop', '/shop'], ...(cat ? [[cat.name, `/collections/${cat.slug}`] as [string, string]] : []), [p.name]]} />
          <div className="qp-product__grid">
            <div className="qp-product__gallery">
              {off > 0 && productInStock(p) && <span className="qp-badge qp-badge--sale qp-product__badge">-{off}%</span>}
              <Gallery images={p.images} name={p.name} />
            </div>
            <div className="qp-product__summary">
              {p.brand && <p className="qp-eyebrow">{p.brand}</p>}
              <h1 className="qp-product__title">{p.name}</h1>
              <BuyBox
                key={p.id} id={p.id} name={p.name} url={url} sizes={p.sizes} number={s.wa_number} greeting={s.wa_greeting}
                fallbackHref={
                  productInStock(p)
                    ? waUrl(s.wa_number, defaultProductMessage(p, s.wa_greeting, url))
                    : waUrl(s.wa_number, `${s.wa_greeting}\n\nWhen will this perfume be back in stock?\n\n${p.name}\n${url}`)
                }
                trust={s.trust_points.split(/\r?\n/).map((t) => t.trim()).filter(Boolean).slice(0, 4)}
              />
              {p.summary && <p className="qp-product__excerpt qp-lines">{p.summary}</p>}
              {facts.length > 0 && <dl className="qp-facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
              {s.shipping_note && <p className="qp-product__ship qp-lines">{s.shipping_note}</p>}
            </div>
          </div>

          {notes.length > 0 && (
            <section className="qp-notes" aria-labelledby="notes-title">
              <h2 id="notes-title" className="qp-display">Fragrance notes</h2>
              <ol className="qp-notes__list">{notes.map(([k, v]) => <li key={k}><h3>{k}</h3><p>{v}</p></li>)}</ol>
            </section>
          )}
          {p.description && (
            <section className="qp-desc" aria-labelledby="desc-title">
              <h2 id="desc-title" className="qp-display">About this fragrance</h2>
              <div className="qp-prose"><RichText text={p.description} /></div>
            </section>
          )}
          {related.length > 0 && <section className="qp-related"><SectionHead eyebrow="You may also like" title="Related perfumes" /><ProductRail products={related} settings={s} /></section>}
          {recommended.length > 0 && <section className="qp-related"><SectionHead eyebrow="Chosen for you" title="Recommended fragrances" /><ProductRail products={recommended} settings={s} /></section>}
        </div>
      </div>
    </main>
  );
}
