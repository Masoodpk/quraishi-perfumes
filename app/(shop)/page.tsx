import Link from 'next/link';
import { JsonLd, SectionHead, WaLink } from '@/components/bits';
import { Icon, type IconName } from '@/components/icon';
import { Newsletter } from '@/components/newsletter';
import { Photo } from '@/components/photo';
import { ProductRail } from '@/components/product-card';
import { CategoryTiles } from '@/components/tiles';
import { newest } from '@/lib/catalogue';
import { imageUrl } from '@/lib/images';
import { safeUrl, type Settings } from '@/lib/settings';
import { getShop } from '@/lib/shop';
import { SITE_NAME, siteUrl } from '@/lib/site';
import type { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  const { settings: s } = await getShop();
  return { description: s.hero_text.slice(0, 158), alternates: { canonical: '/' } };
}

function Promo({ n, s, attars }: { n: 1 | 2; s: Settings; attars?: boolean }) {
  if (!s[`promo${n}_heading`]) return null;
  const image = s[`promo${n}_image`];
  const href = safeUrl(s[`promo${n}_url`]) || (attars ? '/collections/attars' : '/shop');
  return (
    <section className={`qp-section qp-promo qp-promo--${n}${image ? '' : ' qp-promo--noimg'}`}>
      <div className="qp-container">
        <div className="qp-promo__card">
          {image && <div className="qp-promo__media"><Photo path={image} alt="" sizes="(min-width: 900px) 50vw, 100vw" /></div>}
          <div className="qp-promo__copy">
            {s[`promo${n}_eyebrow`] && <p className="qp-eyebrow qp-eyebrow--gold">{s[`promo${n}_eyebrow`]}</p>}
            <h2 className="qp-display">{s[`promo${n}_heading`]}</h2>
            {s[`promo${n}_text`] && <p>{s[`promo${n}_text`]}</p>}
            {s[`promo${n}_btn`] && <Link className="qp-btn qp-btn--gold" href={href}>{s[`promo${n}_btn`]}</Link>}
          </div>
        </div>
      </div>
    </section>
  );
}

const ROWS = [
  ['mens-perfumes', 'For him', "Men's perfumes"],
  ['womens-perfumes', 'For her', "Women's perfumes"],
  ['unisex-perfumes', 'For everyone', 'Unisex perfumes'],
] as const;
const WHY_ICONS: IconName[] = ['gem', 'drop', 'chat', 'check'];

export default async function Home() {
  const { settings: s, categories, pages, products } = await getShop();
  const tiles = [1, 2, 3, 4].flatMap((n) => categories.find((c) => c.slug === s[`collection_${n}`]) ?? []);
  const featured = products.filter((p) => p.featured).slice(0, 4);
  const why = [1, 2, 3, 4].filter((n) => s[`why${n}_title`]);
  const reviews = [1, 2, 3].filter((n) => s[`testi${n}_quote`]);
  const insta = [1, 2, 3, 4, 5, 6].map((n) => s[`insta_${n}`]).filter(Boolean);
  const instaUrl = safeUrl(s.instagram);
  const number = s.wa_number.replace(/\D+/g, '');
  const base = siteUrl();

  return (
    <main id="main" className="qp-main qp-main--home">
      <JsonLd
        data={{
          '@context': 'https://schema.org', '@type': 'Store', name: SITE_NAME, url: base,
          logo: `${base}/brand/logo.png`, image: s.hero_image ? imageUrl(s.hero_image, 1400) : `${base}/brand/share.jpg`,
          email: s.email || undefined, telephone: number ? `+${number}` : undefined, address: s.address || undefined,
          sameAs: [s.instagram, s.facebook, s.youtube].map(safeUrl).filter(Boolean),
        }}
      />

      <section className="qp-hero">
        <div className="qp-container qp-hero__grid">
          <div className="qp-hero__copy">
            {s.hero_eyebrow && <p className="qp-eyebrow qp-eyebrow--gold">{s.hero_eyebrow}</p>}
            <h1 className="qp-hero__title">{s.hero_heading || SITE_NAME}</h1>
            {s.hero_text && <p className="qp-hero__text">{s.hero_text}</p>}
            <div className="qp-hero__actions">
              {s.hero_btn && <Link className="qp-btn qp-btn--gold" href={safeUrl(s.hero_url) || '/shop'}>{s.hero_btn}</Link>}
              <WaLink settings={s} className="qp-btn qp-btn--ghost-light" label="Ask on WhatsApp" size={18} />
            </div>
          </div>
          {s.hero_image ? (
            <div className="qp-hero__media"><Photo path={s.hero_image} alt="" className="qp-hero__img" sizes="(min-width: 900px) 50vw, 100vw" priority /></div>
          ) : (
            <div className="qp-hero__media qp-hero__media--art">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="qp-hero__art" src="/brand/hero-bottle-440.webp" srcSet="/brand/hero-bottle-440.webp 440w, /brand/hero-bottle-760.webp 760w"
                sizes="(min-width: 900px) 300px, 200px" width={760} height={1675} alt="A bottle of Quraishi Perfumes" fetchPriority="high"
              />
            </div>
          )}
        </div>
      </section>

      {tiles.length > 0 && (
        <section className="qp-section qp-collections">
          <div className="qp-container">
            <SectionHead eyebrow="Collections" title={s.collections_head} href={categories.length > tiles.length ? '/collections' : undefined} label="All collections" />
            <CategoryTiles categories={tiles} products={products} />
          </div>
        </section>
      )}

      {featured.length > 0 && (
        <section className="qp-section qp-row">
          <div className="qp-container">
            <SectionHead eyebrow="Featured" title="Signature selection" href="/shop?featured=1" />
            <ProductRail products={featured} settings={s} />
          </div>
        </section>
      )}

      {products.length > 0 && (
        <section className="qp-section qp-row qp-row--tint">
          <div className="qp-container">
            <SectionHead eyebrow="Just in" title="New arrivals" href="/shop?sort=new" />
            <ProductRail products={newest(products)} settings={s} />
          </div>
        </section>
      )}

      <Promo n={1} s={s} attars={categories.some((c) => c.slug === 'attars')} />

      {ROWS.map(([slug, eyebrow, title]) => {
        const id = categories.find((c) => c.slug === slug)?.id;
        const list = id ? products.filter((p) => p.categories.includes(id)).slice(0, 4) : [];
        return list.length > 0 && (
          <section key={slug} className="qp-section qp-row">
            <div className="qp-container">
              <SectionHead eyebrow={eyebrow} title={title} href={`/collections/${slug}`} />
              <ProductRail products={list} settings={s} />
            </div>
          </section>
        );
      })}

      <Promo n={2} s={s} />

      {s.about_heading && (
        <section className={`qp-section qp-about${s.about_image ? '' : ' qp-about--noimg'}`}>
          <div className="qp-container qp-about__grid">
            {s.about_image && <div className="qp-about__media"><Photo path={s.about_image} alt="" sizes="(min-width: 900px) 50vw, 100vw" /></div>}
            <div className="qp-about__copy">
              {s.about_eyebrow && <p className="qp-eyebrow">{s.about_eyebrow}</p>}
              <h2 className="qp-display">{s.about_heading}</h2>
              <p className="qp-lede qp-lines">{s.about_text}</p>
              {s.about_btn && pages.some((p) => p.slug === 'about-us') && (
                <Link className="qp-link" href="/about-us">{s.about_btn} <Icon name="arrow" size={16} /></Link>
              )}
            </div>
          </div>
        </section>
      )}

      {why.length > 0 && (
        <section className="qp-section qp-why">
          <div className="qp-container">
            {s.why_heading && <h2 className="qp-display qp-center">{s.why_heading}</h2>}
            <ul className="qp-why__grid">
              {why.map((n) => <li key={n}><Icon name={WHY_ICONS[n - 1]} size={30} /><h3>{s[`why${n}_title`]}</h3><p>{s[`why${n}_text`]}</p></li>)}
            </ul>
          </div>
        </section>
      )}

      {reviews.length > 0 && (
        <section className="qp-section qp-testi">
          <div className="qp-container">
            <h2 className="qp-display qp-center">{s.testi_heading}</h2>
            <ul className="qp-testi__grid">
              {reviews.map((n) => (
                <li key={n}><figure><blockquote><p>{s[`testi${n}_quote`]}</p></blockquote>{s[`testi${n}_name`] && <figcaption>{s[`testi${n}_name`]}</figcaption>}</figure></li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {(insta.length > 0 || instaUrl) && (
        <section className="qp-section qp-insta">
          <div className="qp-container">
            <div className="qp-head">
              <div><p className="qp-eyebrow">Instagram</p><h2 className="qp-head__title">{s.insta_heading}</h2></div>
              {instaUrl && <a className="qp-link" href={instaUrl} target="_blank" rel="noopener">Open Instagram <Icon name="arrow" size={16} /></a>}
            </div>
            <ul className="qp-insta__grid">
              {insta.map((img) => {
                const photo = <Photo path={img} alt="" sizes="(min-width: 900px) 16vw, 33vw" />;
                return <li key={img}>{instaUrl ? <a href={instaUrl} target="_blank" rel="noopener" aria-label="View on Instagram">{photo}</a> : photo}</li>;
              })}
            </ul>
          </div>
        </section>
      )}

      <section className="qp-section qp-cta">
        <div className="qp-container qp-cta__inner">
          <div>
            <p className="qp-eyebrow qp-eyebrow--gold">WhatsApp</p>
            <h2 className="qp-display">{s.cta_heading}</h2>
            {s.cta_text && <p className="qp-lede">{s.cta_text}</p>}
          </div>
          <WaLink settings={s} className="qp-btn qp-btn--wa" />
        </div>
      </section>

      {s.news_heading && (
        <section className="qp-section qp-news">
          <div className="qp-container qp-news__inner">
            <h2 className="qp-display">{s.news_heading}</h2>
            {s.news_text && <p>{s.news_text}</p>}
            <Newsletter />
          </div>
        </section>
      )}
    </main>
  );
}
