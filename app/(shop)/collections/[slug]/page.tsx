import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Banner } from '@/components/banner';
import { Listing } from '@/components/listing';
import { readFilters } from '@/lib/catalogue';
import { getShop } from '@/lib/shop';

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getShop()).categories.map((c) => ({ slug: c.slug }));
}

const find = async (slug: string) => (await getShop()).categories.find((c) => c.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await find((await params).slug);
  if (!c) return {};
  return { title: c.name, description: (c.description || `${c.name} from Quraishi Perfumes. Order in a message on WhatsApp.`).slice(0, 158), alternates: { canonical: `/collections/${c.slug}` } };
}

export default async function CollectionPage({ params }: Props) {
  const c = await find((await params).slug);
  if (!c) notFound();
  return (
    <main id="main" className="qp-main">
      <Banner title={c.name} text={c.description} image={c.image} crumbs={[['Shop', '/shop'], [c.name]]} />
      <div className="qp-container qp-listing">
        <Listing shop={await getShop()} filters={readFilters({}, c.slug)} />
      </div>
    </main>
  );
}
