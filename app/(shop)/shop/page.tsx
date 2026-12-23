import type { Metadata } from 'next';
import { Breadcrumb } from '@/components/bits';
import { Listing } from '@/components/listing';
import { activeCount, readFilters, type SearchParams } from '@/lib/catalogue';
import { getShop } from '@/lib/shop';

type Props = { searchParams: Promise<SearchParams> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const f = readFilters(await searchParams);
  return {
    title: 'Shop all perfumes',
    description: 'Browse every perfume and attar from Quraishi Perfumes and order in a message on WhatsApp.',
    alternates: { canonical: '/shop' },
    // Filtered lists repeat the same perfumes, so search engines skip them.
    robots: activeCount(f) || f.sort ? { index: false, follow: true } : undefined,
  };
}

export default async function ShopPage({ searchParams }: Props) {
  const shop = await getShop();
  const f = readFilters(await searchParams);
  const cat = shop.categories.find((c) => c.slug === f.cat);
  const title = f.q ? `Results for “${f.q}”` : cat ? cat.name : 'Shop';
  return (
    <main id="main" className="qp-main">
      <div className="qp-container">
        <header className="qp-pagehead">
          <Breadcrumb items={title === 'Shop' ? [['Shop']] : [['Shop', '/shop'], [title]]} />
          <h1 className="qp-pagehead__title">{title}</h1>
          {cat?.description && <p>{cat.description}</p>}
        </header>
        <Listing shop={shop} filters={f} />
      </div>
    </main>
  );
}
