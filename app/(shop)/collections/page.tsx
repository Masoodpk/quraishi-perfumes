import type { Metadata } from 'next';
import { CategoryTiles } from '@/components/tiles';
import { getShop } from '@/lib/shop';

export const metadata: Metadata = { title: 'Collections', description: 'Every collection of perfumes and attars from Quraishi Perfumes.', alternates: { canonical: '/collections' } };

export default async function Collections() {
  const { categories, products } = await getShop();
  return (
    <main id="main" className="qp-main">
      <div className="qp-container">
        <header className="qp-pagehead qp-pagehead--center"><p className="qp-eyebrow">Browse</p><h1 className="qp-pagehead__title">Collections</h1></header>
        <CategoryTiles categories={categories} products={products} counts />
      </div>
    </main>
  );
}
