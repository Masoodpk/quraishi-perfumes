import type { Metadata } from 'next';
import { content as c } from './content';
import { Stage } from './stage';
import { fromStore, links, siteUrl } from './store';

export const metadata: Metadata = { title: c.title, description: c.description, alternates: { canonical: '/' } };

/** The order of the data-scene sections matches the poses in landing/scene/poses.ts. */
export default async function Landing() {
  const { perfumes, whatsapp } = await fromStore();
  const about = { '@context': 'https://schema.org', '@type': 'WebSite', name: c.title, url: siteUrl() };

  return (
    <div className="ld" data-tone="dark">
      <a className="ld-skip" href={links.store}>{c.enter}</a>
      <Stage />

      <header className="ld-top">
        <span className="ld-logo" role="img" aria-label={c.title} />
        <a className="ld-top__link" href={links.store}>{c.enter}</a>
      </header>

      <main>
        <section className="ld-part ld-part--bottle" data-scene="0">
          <div className="ld-hold">
            <h1>{c.bottle.heading}</h1>
            <p>{c.bottle.text}</p>
            <a className="ld-btn" href={links.store}>{c.enter}</a>
          </div>
        </section>

        <section className="ld-part ld-part--cap" data-scene="1">
          <div className="ld-hold"><h2>{c.cap.heading}</h2><p>{c.cap.text}</p></div>
        </section>

        <section className="ld-part ld-part--perfume" data-scene="2">
          <div className="ld-hold"><h2>{c.perfume.heading}</h2><p>{c.perfume.text}</p></div>
        </section>

        <section className="ld-part ld-part--spray" data-scene="3" data-spray>
          <div className="ld-hold">
            <h2>{c.spray.heading}</h2>
            <button className="ld-btn" type="button">{c.spray.button}</button>
          </div>
        </section>

        <section className="ld-part ld-part--name" data-scene="4">
          <div className="ld-hold"><h2 lang="ar" dir="rtl">{c.name.arabic}</h2><p>{c.name.text} <span className="ld-play">{c.name.play}</span></p></div>
        </section>

        <section className="ld-part ld-part--perfumes" data-scene="5">
          <h2>{c.perfumes.heading}</h2>
          <ul>
            {perfumes.map((p, i) => (
              <li key={p.href} data-drift={[0.05, -0.07, 0.03, -0.09][i]}>
                <a href={p.href}>
                  <span className="ld-frame">
                    {/* eslint-disable-next-line @next/next/no-img-element -- both sizes are made at upload */}
                    <img src={p.small} srcSet={`${p.small} 600w, ${p.large} 1400w`} sizes="(min-width: 900px) 40vw, 72vw" alt="" loading="lazy" decoding="async" />
                  </span>
                  <strong>{p.name}</strong>
                  <span>{p.brand}</span>
                  <span>{p.price}</span>
                </a>
              </li>
            ))}
          </ul>
          <a className="ld-link" href={links.all}>{c.perfumes.all}</a>
        </section>

        <section className="ld-part ld-part--door" data-scene="6">
          <div className="ld-hold">
            <h2>{c.door.heading}</h2>
            <p>{c.door.text}</p>
            <a className="ld-btn" href={links.store} data-door>{c.enter}</a>
            {whatsapp && <a className="ld-link" href={whatsapp} target="_blank" rel="noopener">{c.door.ask}</a>}
          </div>
        </section>
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(about).replace(/</g, '\\u003c') }} />
    </div>
  );
}
