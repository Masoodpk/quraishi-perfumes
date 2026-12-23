import type { Product, Size } from './types';

export const rupees = (n: number) => `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

export const sizePrice = (s: Size) => s.sale_price ?? s.price;
export const inStock = (s: Size) => s.stock === null || s.stock > 0;
export const productInStock = (p: Pick<Product, 'sizes'>) => p.sizes.some(inStock);

/** Sizes a customer can buy now. If all are sold out, all of them, so a price still shows. */
const offered = (p: Pick<Product, 'sizes'>) => (productInStock(p) ? p.sizes.filter(inStock) : p.sizes);
export const minPrice = (p: Pick<Product, 'sizes'>) => Math.min(...offered(p).map(sizePrice));
export const maxPrice = (p: Pick<Product, 'sizes'>) => Math.max(...offered(p).map(sizePrice));
export const onSale = (p: Pick<Product, 'sizes'>) => offered(p).some((s) => s.sale_price !== null);

/** Biggest discount in percent, or 0. */
export const discount = (p: Pick<Product, 'sizes'>) =>
  Math.max(0, ...offered(p).map((s) => (s.sale_price === null || !s.price ? 0 : Math.round((1 - s.sale_price / s.price) * 100))));
