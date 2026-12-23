'use client';
import Link from 'next/link';
import { useState } from 'react';
import { clearCart, setQty, useCart } from '@/lib/cart';
import { inStock, rupees, sizePrice } from '@/lib/pricing';
import type { Size } from '@/lib/types';
import { cartMessage, waUrl } from '@/lib/whatsapp';
import { Icon } from './icon';
import { Photo } from './photo';
import { Quantity } from './quantity';
import { useOrderBar } from './use-order-bar';

export type CartItem = { id: string; name: string; slug: string; image: string; sizes: Size[] };
type Line = { item: CartItem; size: Size; qty: number };

export function CartView({ items, number, greeting }: { items: CartItem[]; number: string; greeting: string }) {
  const cart = useCart();
  if (!cart) return <p className="qp-cart-help">Loading your cart…</p>;

  // Prices and stock come from the shop, never from the saved cart, so an old cart cannot show an old price.
  const lines: Line[] = [];
  const lost: string[] = [];
  for (const l of cart) {
    const item = items.find((i) => i.id === l.product);
    const size = item?.sizes.find((s) => s.id === l.size);
    if (item && size && inStock(size)) lines.push({ item, size, qty: Math.min(l.qty, size.stock ?? l.qty) });
    else lost.push(l.size);
  }

  const gone = lost.length;
  const notice = gone > 0 && (
    <p className="qp-notice">{gone === 1 ? 'One perfume in your cart is no longer available and is not in this order.' : `${gone} perfumes in your cart are no longer available and are not in this order.`}{' '}<button type="button" className="qp-textbtn" onClick={() => lost.forEach((id) => setQty(id, 0))}>Remove</button></p>
  );

  if (!lines.length) {
    return (
      <>
        {notice}
        <div className="qp-empty">
          <h2>Your cart is empty</h2>
          <p>Add a perfume and it will wait for you here.</p>
          <Link className="qp-btn qp-btn--dark" href="/shop">Browse perfumes</Link>
        </div>
      </>
    );
  }
  return <>{notice}<FullCart lines={lines} number={number} greeting={greeting} /></>;
}

function FullCart({ lines, number, greeting }: { lines: Line[]; number: string; greeting: string }) {
  const [opened, setOpened] = useState(false);
  const { target, on } = useOrderBar<HTMLAnchorElement>();
  const total = lines.reduce((n, l) => n + sizePrice(l.size) * l.qty, 0);
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const href = waUrl(number, cartMessage(greeting, lines.map((l) => ({ name: l.item.name, size: l.size.label, price: sizePrice(l.size), qty: l.qty }))));

  const button = (className: string, ref?: React.Ref<HTMLAnchorElement>) => (
    <a ref={ref} className={`qp-btn qp-btn--wa ${className}`} href={href} target="_blank" rel="noopener" onClick={() => setOpened(true)}>
      <Icon name="whatsapp" /><span>Order all via WhatsApp</span>
    </a>
  );

  return (
    <div className="qp-cart">
      <div>
        <Link className="qp-backlink" href="/shop"><span aria-hidden="true">←</span> Continue shopping</Link>
        <ul className="qp-cart__lines">
          {lines.map(({ item, size, qty }) => (
            <li key={size.id}>
              <Link href={`/product/${item.slug}`} className="qp-cart__photo" tabIndex={-1} aria-hidden="true"><Photo path={item.image} alt="" sizes="96px" /></Link>
              <div className="qp-cart__name">
                <Link href={`/product/${item.slug}`}>{item.name}</Link>
                <span>{[size.label, rupees(sizePrice(size))].filter(Boolean).join(' · ')}</span>
              </div>
              <div className="qp-cart__qty"><Quantity value={qty} stock={size.stock} onChange={(n) => setQty(size.id, n)} label={`Quantity of ${item.name}`} /></div>
              <p className="qp-cart__sum">{rupees(sizePrice(size) * qty)}</p>
              <button type="button" className="qp-iconbtn qp-cart__remove" aria-label={`Remove ${item.name}`} onClick={() => setQty(size.id, 0)}><Icon name="close" size={18} /></button>
            </li>
          ))}
        </ul>
      </div>
      <section className="qp-totals" aria-labelledby="totals">
        <h2 id="totals">Your order</h2>
        <p className="qp-totals__row"><span>Total</span><strong>{rupees(total)}</strong></p>
        {button('qp-btn--block', target)}
        <p className="qp-cart-help">WhatsApp opens with your order written out. Press send there to place it. We confirm availability, payment and delivery in the chat.</p>
        {opened && <p className="qp-cart-help">Your cart is saved here until you clear it. <button type="button" className="qp-textbtn" onClick={clearCart}>Clear cart</button></p>}
      </section>
      <div className={`qp-cartbar${on ? ' is-on' : ''}`} inert={!on}>
        <div className="qp-cartbar__info">
          <span className="qp-cartbar__count">{count} {count === 1 ? 'item' : 'items'}</span>
          <span className="qp-cartbar__total">{rupees(total)}</span>
        </div>
        {button('qp-btn--sm')}
      </div>
    </div>
  );
}
