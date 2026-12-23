import Link from 'next/link';
import type { Category, Product } from '@/lib/types';
import { Photo } from './photo';

export function CategoryTiles({ categories, products }: { categories: Category[]; products: Product[] }) {
  return (
    <ul className="qp-tiles">
      {categories.map((c, i) => {
        const inside = products.filter((p) => p.categories.includes(c.id)).length;
        return (
          <li key={c.id}>
            <Link className="qp-tile" href={`/collections/${c.slug}`}>
              <span className="qp-tile__art qp-arch">
                {c.image ? <Photo path={c.image} alt="" sizes="(min-width: 800px) 25vw, 50vw" /> : (
                  // Until the owner adds a photo: a different close-up of the house bottle on each card.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className={`qp-tile__bottle qp-tile__bottle--${i % 4}`} src="/brand/hero-bottle-760.webp" alt="" loading="lazy" width={760} height={1675} />
                )}
              </span>
              <span className="qp-tile__name">{c.name}</span>
              <span className="qp-tile__cta">{inside ? `${inside} ${inside === 1 ? 'perfume' : 'perfumes'}` : 'Coming soon'}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
