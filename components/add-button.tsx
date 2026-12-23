'use client';
import { addToCart } from '@/lib/cart';
import { Icon } from './icon';
import { toast } from './toast';

export function AddButton({ product, size, stock, name }: { product: string; size: string; stock: number | null; name: string }) {
  return (
    <button
      type="button" className="qp-card__add" aria-label={`Add ${name} to cart`}
      onClick={() => {
        addToCart(product, size, 1, stock);
        toast('Added to your cart', true);
      }}
    >
      <Icon name="bag" />
    </button>
  );
}
