import Link from 'next/link';
import { JsonLd, Price, WaLink } from '@/components/bits';
import { Finder } from '@/components/finder';
import { Hero } from '@/components/hero';
import { Icon, type IconName } from '@/components/icon';
import { Newsletter } from '@/components/newsletter';
import { Photo } from '@/components/photo';
import { ProductRail } from '@/components/product-card';
import { Tabs, type Tab } from '@/components/rail';
import { CategoryTiles } from '@/components/tiles';
import { newest, notesOf } from '@/lib/catalogue';
import { imageUrl } from '@/lib/images';
import { minPrice, productInStock } from '@/lib/pricing';
import { safeUrl, type Settings } from '@/lib/settings';
import { getShop } from '@/lib/shop';
import { SITE_NAME, siteUrl, STORE_HOME } from '@/lib/site';
import type { Product } from '@/lib/types';
import type { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  const { settings: s } = await getShop();
  return { title: 'Perfume store', description: s.hero_text.slice(0, 158), alternates: { canonical: STORE_HOME } };
}

function Promo({ n, s, attars = true }: { n: 1 | 2; s: Settings; attars?: boolean }) {
  // The starter attar banner waits until there are attars to show.
  if (!s[`promo${n}_heading`] || (!attars && !s[`promo${n}_url`])) return null;
  const image = s[`promo${n}_image`];
  const href = safeUrl(s[`promo${n}_url`]) || (n === 1 ? '/collections/attars' : '/shop');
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

const FACT_ICONS: IconName[] = ['gem', 'drop', 'chat', 'check'];
const notesOfOne = (p: Product) => ([['Top', p.top_notes], ['Heart', p.middle_notes], ['Base', p.base_notes]] as const).filter(([, v]) => v);

export default async function Home() {
  const { settings: s, categories, pages, products } = await getShop();
  const tiles = [1, 2, 3, 4].flatMap((n) => categories.find((c) => c.slug === s[`collection_${n}`]) ?? []);
  const facts = [1, 2, 3, 4].filter((n) => s[`why${n}_title`]);
  const reviews = [1, 2, 3].filter((n) => s[`testi${n}_quote`]);
  const insta = [1, 2, 3, 4, 5, 6].map((n) => s[`insta_${n}`]).filter(Boolean);
  const instaUrl = safeUrl(s.instagram);
  const number = s.wa_number.replace(/\D+/g, '');
  const base = siteUrl();

  // Each perfume gets one big moment: the first featured one has its own section, the next two are banner slides.
  const stars = products.filter((p) => p.featured && p.images[0] && productInStock(p));
  const spotlight = stars[0];
  const inBanner = s.hero_products ? stars.slice(1, 3) : [];

  const recent = newest(products, 10);
  const tabs: Tab[] = [
    { key: 'new', label: 'New in', panel: <ProductRail products={recent} settings={s} ask={s.finder_heading} /> },
    ...categories.flatMap((c) => {
      const list = products.filter((p) => p.categories.includes(c.id));
      // A tab that would repeat the first one is left out.
      return list.length && list.length < products.length ? [{ key: c.slug, label: c.name, panel: <ProductRail products={list.slice(0, 10)} settings={s} ask={s.finder_heading} /> }] : [];
    }),
  ];
  const notes = notesOf(products);
  const attarsId = categories.find((c) => c.slug === 'attars')?.id;
  const attars = products.some((p) => p.categories.includes(attarsId ?? ''));

  const slides = [
    {
      key: 'house', label: s.hero_heading || SITE_NAME,
      content: (
        <div className={`qp-slide__in${s.hero_image ? ' qp-slide__in--photo' : ' qp-slide__in--stage'}`}>
          {s.hero_image ? <div className="qp-slide__photo"><Photo path={s.hero_image} alt="" sizes="100vw" priority /></div> : (
            <div className="qp-stage">
              <svg className="qp-stage__word" viewBox="0 0 1000 176" aria-hidden="true" focusable="false">
                <defs><linearGradient id="qp-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8d6d35" /><stop offset=".45" stopColor="#ecd9ae" /><stop offset="1" stopColor="#8d6d35" /></linearGradient></defs>
                <text x="4" y="146" textLength="992" fill="url(#qp-gold)">QURAISHI</text>
              </svg>
              <div className="qp-stage__bottle">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/brand/hero-bottle-440.webp" srcSet="/brand/hero-bottle-440.webp 440w, /brand/hero-bottle-760.webp 760w"
                  sizes="(min-width: 900px) 260px, 180px" width={760} height={1675} alt="A bottle of Quraishi Perfumes" fetchPriority="high"
                />
                <i />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="qp-stage__mirror" src="/brand/hero-bottle-440.webp" width={760} height={1675} alt="" />
              </div>
            </div>
          )}
          <div className="qp-container"><div className="qp-slide__copy">
            <h1>{s.hero_heading || SITE_NAME}</h1>
            {s.hero_text && <p>{s.hero_text}</p>}
            <div className="qp-slide__actions">
              {s.hero_btn && <Link className="qp-btn qp-btn--gold" href={safeUrl(s.hero_url) || '/shop'}>{s.hero_btn}</Link>}
              {s.finder_heading && <a className="qp-btn qp-btn--ghost-light" href="#find">{s.finder_heading}</a>}
            </div>
          </div></div>
        </div>
      ),
    },
    ...[2, 3].filter((n) => s[`slide${n}_image`]).map((n) => ({
      key: `own-${n}`, label: s[`slide${n}_heading`] || `Banner ${n}`,
      content: (
        <div className="qp-slide__in qp-slide__in--photo">
          <div className="qp-slide__photo"><Photo path={s[`slide${n}_image`]} alt="" sizes="100vw" /></div>
          <div className="qp-container"><div className="qp-slide__copy">
            {s[`slide${n}_heading`] && <h2>{s[`slide${n}_heading`]}</h2>}
            {s[`slide${n}_text`] && <p>{s[`slide${n}_text`]}</p>}
            {s[`slide${n}_btn`] && <div className="qp-slide__actions"><Link className="qp-btn qp-btn--gold" href={safeUrl(s[`slide${n}_url`]) || '/shop'}>{s[`slide${n}_btn`]}</Link></div>}
          </div></div>
        </div>
      ),
    })),
    ...inBanner.map((p) => ({
      key: p.slug, label: p.name,
      content: (
        <div className="qp-slide__in qp-slide__in--split">
          <div className="qp-slide__panel"><Photo path={p.images[0]} alt={p.name} sizes="(min-width: 900px) 50vw, 100vw" /></div>
          <div className="qp-container"><div className="qp-slide__copy">
            {p.brand && <p className="qp-slide__brand">{p.brand}</p>}
            <h2>{p.name}</h2>
            <p>{p.summary || [p.family, p.concentration].filter(Boolean).join(', ')}</p>
            <p className="qp-slide__price"><Price sizes={p.sizes} /></p>
            <div className="qp-slide__actions"><Link className="qp-btn qp-btn--gold" href={`/product/${p.slug}`}>Discover it</Link></div>
          </div></div>
        </div>
      ),
    })),
  ];

  return (
    <main id="main" className="qp-main qp-main--home">
      <JsonLd
        data={{
          '@context': 'https://schema.org', '@type': 'Store', name: SITE_NAME, url: base + STORE_HOME,
          logo: `${base}/brand/logo.png`, image: s.hero_image ? imageUrl(s.hero_image, 1400) : `${base}/brand/share.jpg`,
          email: s.email || undefined, telephone: number ? `+${number}` : undefined, address: s.address || undefined,
          sameAs: [s.instagram, s.facebook, s.youtube].map(safeUrl).filter(Boolean),
        }}
      />

      <Hero slides={slides} />

      {facts.length > 0 && (
        <section className="qp-assure" aria-label="Why customers choose us">
          <ul className="qp-container">
            {facts.map((n) => <li key={n}><Icon name={FACT_ICONS[n - 1]} size={24} /><div><h2>{s[`why${n}_title`]}</h2><p>{s[`why${n}_text`]}</p></div></li>)}
          </ul>
        </section>
      )}

      {products.length > 0 && (
        <section className="qp-section qp-collection">
          <div className="qp-container">
            <div className="qp-head"><h2 className="qp-head__title">The collection</h2><Link className="qp-link" href="/shop">View all <Icon name="arrow" size={16} /></Link></div>
            <Tabs tabs={tabs} label="Perfume collections" />
          </div>
        </section>
      )}

      {spotlight && (
        <section className="qp-spot">
          <div className="qp-container qp-spot__grid">
            <Link className="qp-spot__photo qp-arch" href={`/product/${spotlight.slug}`} tabIndex={-1} aria-hidden="true"><Photo path={spotlight.images[0]} alt="" sizes="(min-width: 900px) 460px, 80vw" /></Link>
            <div>
              {spotlight.brand && <p className="qp-slide__brand">{spotlight.brand}</p>}
              <h2>{spotlight.name}</h2>
              {spotlight.summary && <p className="qp-spot__text qp-lines">{spotlight.summary}</p>}
              {notesOfOne(spotlight).length > 0 && <dl className="qp-spot__notes">{notesOfOne(spotlight).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
              <div className="qp-spot__end"><p><Price sizes={spotlight.sizes} /></p><Link className="qp-btn qp-btn--gold" href={`/product/${spotlight.slug}`}>Discover it</Link></div>
            </div>
          </div>
        </section>
      )}

      {tiles.length > 0 && (
        <section className="qp-section">
          <div className="qp-container">
            <div className="qp-head"><h2 className="qp-head__title">{s.collections_head}</h2>{categories.length > tiles.length && <Link className="qp-link" href="/collections">All collections <Icon name="arrow" size={16} /></Link>}</div>
            <CategoryTiles categories={tiles} products={products} />
          </div>
        </section>
      )}

      {s.finder_heading && (
        <section className="qp-section qp-find" id="find">
          <div className="qp-container">
            <Finder
              heading={s.finder_heading} text={s.finder_text} number={number} greeting={s.wa_greeting}
              items={products.filter(productInStock).map((p) => ({ slug: p.slug, name: p.name, brand: p.brand, gender: p.gender, family: p.family, price: minPrice(p), image: p.images[0] ?? '' }))}
            />
          </div>
        </section>
      )}

      {notes.length >= 6 && (
        <section className="qp-notesband" aria-label="Shop by note">
          {[notes.filter((_, i) => i % 2 === 0), notes.filter((_, i) => i % 2 === 1)].map((row, i) => (
            <ul key={i}>{row.map((n) => <li key={n}><Link href={`/shop?q=${encodeURIComponent(n)}`}>{n}</Link></li>)}</ul>
          ))}
        </section>
      )}

      <Promo n={1} s={s} attars={attars} />

      {s.about_heading && (
        <section className="qp-section qp-story">
          <div className="qp-container qp-story__grid">
            <div className="qp-story__media qp-arch">
              {s.about_image ? <Photo path={s.about_image} alt="" sizes="(min-width: 900px) 45vw, 90vw" /> : (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="qp-story__bottle" src="/brand/hero-bottle-760.webp" alt="" loading="lazy" width={760} height={1675} />
                </>
              )}
            </div>
            <div>
              <h2 className="qp-display">{s.about_heading}</h2>
              <p className="qp-lede qp-lines">{s.about_text}</p>
              {s.about_btn && pages.some((p) => p.slug === 'about-us') && <Link className="qp-link" href="/about-us">{s.about_btn} <Icon name="arrow" size={16} /></Link>}
            </div>
          </div>
        </section>
      )}

      <Promo n={2} s={s} />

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
              <h2 className="qp-head__title">{s.insta_heading}</h2>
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

      <section className="qp-connect">
        <div className="qp-container qp-connect__grid">
          <div>
            <h2 className="qp-display">{s.cta_heading}</h2>
            {s.cta_text && <p>{s.cta_text}</p>}
            <WaLink settings={s} className="qp-btn qp-btn--wa" />
          </div>
          {s.news_heading && (
            <div>
              <h2 className="qp-display">{s.news_heading}</h2>
              {s.news_text && <p>{s.news_text}</p>}
              <Newsletter />
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
