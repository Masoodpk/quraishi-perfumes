import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { RichText } from '@/components/bits';
import { getShop } from '@/lib/shop';

type Props = { params: Promise<{ page: string }> };

export async function generateStaticParams() {
  return (await getShop()).pages.map((p) => ({ page: p.slug }));
}

const find = async (slug: string) => (await getShop()).pages.find((p) => p.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await find((await params).page);
  return p ? { title: p.title, description: p.body.replace(/^#+ /gm, '').replace(/\s+/g, ' ').slice(0, 158) || undefined, alternates: { canonical: `/${p.slug}` } } : {};
}

export default async function InfoPage({ params }: Props) {
  const p = await find((await params).page);
  if (!p) notFound();
  return (
    <main id="main" className="qp-main">
      <div className="qp-container qp-narrow">
        <header className="qp-pagehead"><h1 className="qp-pagehead__title">{p.title}</h1></header>
        <div className="qp-prose"><RichText text={p.body} /></div>
      </div>
    </main>
  );
}
