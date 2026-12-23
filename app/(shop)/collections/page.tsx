import type { Metadata } from 'next';
import { Banner } from '@/components/banner';
import { CategoryTiles } from '@/components/tiles';
import { getShop } from '@/lib/shop';

export const metadata: Metadata = { title: 'Collections', description: 'Every collection of perfumes and attars from Quraishi Perfumes.', alternates: { canonical: '/collections' } };

export default async function Collections() {
  const { categories, products } = await getShop();
  return (
    <main id="main" className="qp-main">
      <Banner title="Collections" crumbs={[['Collections']]} />
      <div className="qp-container qp-listing">
        <CategoryTiles categories={categories} products={products} />
      </div>
    </main>
  );
}
