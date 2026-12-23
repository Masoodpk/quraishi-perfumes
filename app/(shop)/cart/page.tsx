import type { Metadata } from 'next';
import { CartView, type CartItem } from '@/components/cart-view';
import { getShop } from '@/lib/shop';

export const metadata: Metadata = { title: 'Your cart', robots: { index: false } };

export default async function CartPage() {
  const { products, settings: s } = await getShop();
  const items: CartItem[] = products.map((p) => ({ id: p.id, name: p.name, slug: p.slug, image: p.images[0] ?? '', sizes: p.sizes }));
  return (
    <main id="main" className="qp-main">
      <div className="qp-container">
        <header className="qp-pagehead"><h1 className="qp-pagehead__title">Your cart</h1></header>
        <CartView items={items} number={s.wa_number} greeting={s.wa_greeting} />
      </div>
    </main>
  );
}
