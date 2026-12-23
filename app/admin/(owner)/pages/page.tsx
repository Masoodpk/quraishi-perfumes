import Link from 'next/link';
import { getOwnerShop } from '@/lib/admin-shop';

export default async function Pages() {
  const { pages } = await getOwnerShop();
  return (
    <>
      <div className="ad-head"><h1>Pages</h1></div>
      <ul className="ad-list">{pages.map((p) => <li key={p.slug}><Link href={`/admin/pages/${p.slug}`}><span className="ad-list__main"><strong>{p.title}</strong><span>/{p.slug}</span></span></Link></li>)}</ul>
    </>
  );
}
