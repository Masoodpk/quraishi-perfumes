import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import { content as c } from './content';
import { STORY } from './scene/shots';
import { Stage } from './stage';
import { fromStore, links, siteUrl, type Link } from './store';

export const metadata: Metadata = { title: c.title, description: c.description, alternates: { canonical: '/' } };

/** How far the opening film scrolls, in screens. It follows from the shot list. */
const LENGTH = STORY.reduce((sum, s) => sum + s.hold + s.travel, 0);
const css = (vars: Record<string, string | number>) => vars as CSSProperties;

/** Eastern Arabic numbers for the three moments of the bottle. */
const Moment = ({ n }: { n: string }) => <span className="ld-moment" lang="ar" aria-hidden="true" data-fade>{n}</span>;

function Column({ title, items }: { title: string; items: Link[] }) {
  if (!items.length) return null;
  return (
    <nav aria-label={title}>
      <h2>{title}</h2>
      <ul>{items.map((l) => <li key={l.href}><a href={l.href}>{l.label}</a></li>)}</ul>
    </nav>
  );
}

export default async function Landing() {
  const shop = await fromStore();
  const { perfumes, notes } = shop;
  const about = { '@context': 'https://schema.org', '@type': 'WebSite', name: c.title, url: siteUrl() };
  const parts = notes && ([['top', notes.top], ['heart', notes.heart], ['base', notes.base]] as const);
  const { phone, email, address, hours } = shop.contact;

  return (
    <div className="ld" data-tone="dark">
      <a className="ld-skip" href={links.store}>{c.enter}</a>
      <Stage />

      <header className="ld-top">
        <a className="ld-logo" href="#top" aria-label={c.title} />
        <a className="ld-top__store" href={links.store}>{c.enter}</a>
      </header>

      <main id="top">
        {/* One continuous shot: the bottle, its cap, its glass, the spray and the name. */}
        <section className="ld-film" data-block="story" style={css({ '--length': LENGTH + 1 })}>
          <div className="ld-film__view">
            <div className="ld-shot ld-shot--hero" data-caption="hero">
              <h1 data-words>{c.hero.heading}</h1>
              <div className="ld-shot__side" data-fade>
                <p>{c.hero.text}</p>
                <a className="ld-btn" href="#stone" data-discover>{c.hero.button}</a>
              </div>
            </div>

            <div className="ld-shot ld-shot--cap" id="stone" data-caption="cap">
              <Moment n="١" />
              <h2 data-words>{c.cap.heading}</h2>
              <p data-fade>{c.cap.text}</p>
            </div>

            <div className="ld-shot ld-shot--glass" data-caption="glass">
              <Moment n="٢" />
              <h2 data-words>{c.glass.heading}</h2>
              <p data-fade>{c.glass.text}</p>
            </div>

            <div className="ld-shot ld-shot--spray" data-caption="spray" data-spray>
              <Moment n="٣" />
              <h2 data-words>{c.spray.heading}</h2>
              <button className="ld-btn" type="button" data-fade>{c.spray.button}</button>
            </div>

            <div className="ld-shot ld-shot--name" data-caption="name">
              <h2 lang="ar" dir="rtl" className="ld-hidden">{c.name.arabic}</h2>
              <p className="ld-name" data-fade><strong>{c.name.latin}</strong>{c.name.text}</p>
              <ol className="ld-letters" dir="rtl" data-fade>
                {c.name.letters.map(([letter, sound], i) => <li key={i}><span lang="ar">{letter}</span><small dir="ltr">{sound}</small></li>)}
              </ol>
            </div>
          </div>
        </section>

        {/* The perfumes, on warm paper. */}
        <section className="ld-perfumes" data-paper data-room="light">
          <h2 className="ld-big" data-rise>{c.perfumes.heading}</h2>
          {perfumes.map((p) => (
            <article className="ld-spread" key={p.href}>
              <a href={p.href}>
                <span className="ld-spread__light" data-light />
                <span className="ld-spread__name" aria-hidden="true" data-slide="6" style={css({ '--long': Math.max(p.name.length, 5) })}>{p.name}</span>
                <div className="ld-spread__photo">
                  <picture data-drift="0.05">
                    <source media="(max-width: 700px)" srcSet={p.small} />
                    {/* eslint-disable-next-line @next/next/no-img-element -- both sizes are made at upload */}
                    <img src={p.large} alt="" loading="lazy" decoding="async" />
                  </picture>
                </div>
                <div className="ld-spread__facts" data-lift>
                  <h3>{p.name}</h3>
                  <p>{[p.brand, p.kind].filter(Boolean).join(', ')}</p>
                  {p.line && <p className="ld-spread__line">{p.line}</p>}
                  <p>{p.price}{p.sizes && <span>{p.sizes}</span>}</p>
                  <span className="ld-link">{c.perfumes.see}</span>
                </div>
              </a>
            </article>
          ))}
          <a className="ld-all ld-big" href={links.all} data-rise>{c.perfumes.all}</a>
        </section>

        {/* One drop falls while its notes pass by. */}
        {notes && parts && (
          <section className="ld-notes" data-block="notes" data-room="dark">
            <div className="ld-notes__intro">
              <h2 className="ld-big" data-rise>{c.notes.heading}</h2>
              <p data-lift>{c.notes.text} <a href={notes.href}>{notes.name}{notes.brand && ` by ${notes.brand}`}</a>.</p>
            </div>
            {parts.map(([part, names]) => (
              <div className={`ld-part ld-part--${part}`} key={part}>
                <div className="ld-part__head" data-lift>
                  <h3>{c.notes[part].heading}</h3>
                  <p>{c.notes[part].text}</p>
                </div>
                <ul>{names.map((n, i) => <li key={n} data-drift={[0.09, -0.02, 0.05, -0.05, 0.08, 0][i]} style={css({ '--long': Math.max(n.length, 7) })}>{n}</li>)}</ul>
              </div>
            ))}
          </section>
        )}

        {/* What makes a Quraishi bottle a Quraishi bottle. */}
        <section className="ld-brand" data-paper data-room="light">
          <h2 className="ld-big">{c.brand.heading.map((line) => <span key={line} data-rise>{line} </span>)}</h2>
          <figure className="ld-brand__stone">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <div data-open><img src="/landing/stone.webp" width={2000} height={1200} alt="" loading="lazy" decoding="async" /></div>
            <figcaption data-lift>{c.brand.stone}</figcaption>
          </figure>
          <figure className="ld-brand__ring">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <div data-open><img src="/landing/ring.webp" width={1000} height={1400} alt="" loading="lazy" decoding="async" /></div>
            <figcaption data-lift>{c.brand.ring}</figcaption>
          </figure>
          {shop.about && <p className="ld-brand__about" data-lift>{shop.about}</p>}
          <figure className="ld-brand__script">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <div data-open><img src="/landing/script.webp" width={1000} height={1400} alt="" loading="lazy" decoding="async" /></div>
            <figcaption data-lift>{c.brand.script}</figcaption>
          </figure>
        </section>

        {/* Back to the bottle. The light behind it is the door to the store. */}
        <section className="ld-finale" data-block="finale" data-room="dark">
          <div className="ld-finale__view">
            <h2 data-rise>{c.finale.heading}</h2>
            <div className="ld-shot__side" data-lift>
              <a className="ld-btn" href={links.store} data-door>{c.finale.button}</a>
              {shop.whatsapp && <a className="ld-link" href={shop.whatsapp} target="_blank" rel="noopener">{c.finale.ask}</a>}
            </div>
          </div>
        </section>
      </main>

      <footer className="ld-foot" data-room="dark">
        <div className="ld-foot__brand">
          <span className="ld-foot__logo" role="img" aria-label={c.title} />
          <span className="ld-foot__name" lang="ar" dir="rtl">عطور قريشي</span>
        </div>
        <Column title={c.footer.shop} items={[{ href: links.store, label: c.footer.home }, { href: links.all, label: c.footer.all }, ...shop.collections]} />
        <Column title={c.footer.help} items={[...shop.help, { href: links.contact, label: c.footer.contactPage }]} />
        <Column title={c.footer.legal} items={shop.legal} />
        {(shop.whatsapp || phone || email || address || hours || shop.social.length > 0) && (
          <div>
            <h2>{c.footer.contact}</h2>
            <ul>
              {shop.whatsapp && <li><a href={shop.whatsapp} target="_blank" rel="noopener">WhatsApp</a></li>}
              {shop.social.map((l) => <li key={l.label}><a href={l.href} target="_blank" rel="noopener">{l.label}</a></li>)}
              {phone && <li><a href={`tel:${phone.replace(/[^\d+]/g, '')}`}>{phone}</a></li>}
              {email && <li><a href={`mailto:${email}`}>{email}</a></li>}
              {address && <li className="ld-lines">{address}</li>}
              {hours && <li className="ld-lines">{hours}</li>}
            </ul>
          </div>
        )}
        <p className="ld-foot__base"><span>© {new Date().getFullYear()} {c.title}</span><span>{c.footer.note}</span></p>
      </footer>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(about).replace(/</g, '\\u003c') }} />
    </div>
  );
}
