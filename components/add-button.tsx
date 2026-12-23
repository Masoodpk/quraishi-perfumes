'use client';
import { useState } from 'react';
import { addToCart } from '@/lib/cart';
import { inStock, rupees, sizePrice } from '@/lib/pricing';
import type { Size } from '@/lib/types';
import { Icon } from './icon';
import { toast } from './toast';

/** Adds from a list. With several sizes it asks which one, right on the card. */
export function AddButton({ product, sizes, name }: { product: string; sizes: Size[]; name: string }) {
  const [open, setOpen] = useState(false);
  const add = (s: Size) => {
    addToCart(product, s.id, 1, s.stock);
    setOpen(false);
    toast('Added to your cart', true);
  };
  return (
    <>
      <button
        type="button" className="qp-card__add" aria-expanded={sizes.length > 1 ? open : undefined}
        aria-label={open ? 'Close sizes' : sizes.length > 1 ? `Choose a size of ${name}` : `Add ${name} to cart`}
        onClick={() => (sizes.length > 1 ? setOpen(!open) : add(sizes[0]))}
      >
        <Icon name={open ? 'close' : 'plus'} />
      </button>
      {open && (
        <div className="qp-card__sizes" role="group" aria-label={`Sizes of ${name}`}>
          {sizes.map((s) => (
            <button key={s.id} type="button" disabled={!inStock(s)} onClick={() => add(s)}><span>{s.label}</span><span>{inStock(s) ? rupees(sizePrice(s)) : 'Sold out'}</span></button>
          ))}
        </div>
      )}
    </>
  );
}
