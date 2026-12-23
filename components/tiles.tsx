import Link from 'next/link';
import type { Category, Product } from '@/lib/types';
import { Photo } from './photo';

export function CategoryTiles({ categories, products, counts = false }: { categories: Category[]; products: Product[]; counts?: boolean }) {
  return (
    <ul className="qp-tiles">
      {categories.map((c) => {
        const inside = products.filter((p) => p.categories.includes(c.id));
        return (
          <li key={c.id}>
            <Link className="qp-tile" href={`/collections/${c.slug}`}>
              {c.image && <Photo path={c.image} alt="" sizes="(min-width: 800px) 25vw, 50vw" />}
              <span className="qp-tile__label">
                <span className="qp-tile__name">{c.name}</span>
                <span className="qp-tile__cta">{counts ? `${inside.length} ${inside.length === 1 ? 'perfume' : 'perfumes'}` : 'Explore'}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
