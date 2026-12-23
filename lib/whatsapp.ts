import { maxPrice, minPrice, rupees } from './pricing';
import type { Product } from './types';

/**
 * The site only opens WhatsApp with a message already written. The customer
 * sends it, so nothing here ever says an order was placed or confirmed.
 */
export function waUrl(number: string, message = ''): string {
  const digits = number.replace(/\D+/g, '');
  return `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
}

export function productMessage(o: { greeting: string; name: string; size?: string; price?: string; qty: number; url: string }): string {
  return [
    o.greeting,
    '',
    'I would like to order the following perfume:',
    '',
    `Product: ${o.name}`,
    ...(o.size ? [`Size: ${o.size}`] : []),
    ...(o.price ? [`Price: ${o.price}`] : []),
    `Quantity: ${o.qty}`,
    `Product link: ${o.url}`,
    '',
    'Please share the ordering and delivery details.',
  ].join('\n');
}

/** Message for a product before a size is picked (cards and no-JavaScript links). */
export function defaultProductMessage(p: Product, greeting: string, url: string): string {
  const lo = minPrice(p);
  const hi = maxPrice(p);
  return productMessage({
    greeting,
    name: p.name,
    size: p.sizes.length === 1 ? p.sizes[0].label : '',
    price: lo === hi ? rupees(lo) : `${rupees(lo)} - ${rupees(hi)}`,
    qty: 1,
    url,
  });
}

export function cartMessage(greeting: string, lines: { name: string; size: string; price: number; qty: number }[]): string {
  const total = lines.reduce((sum, l) => sum + l.price * l.qty, 0);
  return [
    greeting,
    '',
    'I would like to order these products:',
    '',
    ...lines.map((l, i) => `${i + 1}. ${[l.name, l.size, rupees(l.price), `Qty ${l.qty}`].filter(Boolean).join(' - ')}`),
    '',
    `Total: ${rupees(total)}`,
    '',
    'Please confirm availability and delivery details.',
  ].join('\n');
}
