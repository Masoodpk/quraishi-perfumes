import 'server-only';
import { imageUrl } from '@/lib/images';
import { inStock, maxPrice, minPrice, productInStock, rupees } from '@/lib/pricing';
import { safeUrl } from '@/lib/settings';
import { getShop } from '@/lib/shop';
import { siteUrl, STORE_HOME } from '@/lib/site';
import type { Product } from '@/lib/types';
import { waUrl } from '@/lib/whatsapp';

/**
 * The only file in this folder that knows the store exists.
 * To move the landing page to a project of its own, replace this file: give the
 * links full addresses (https://shop...) and load the perfumes from there.
 */
export const links = { store: STORE_HOME, all: '/shop', contact: '/contact-us' };
export { siteUrl };

export type Link = { href: string; label: string };
export type Perfume = {
  name: string; brand: string; href: string; price: string; small: string; large: string;
  /** What kind it is and the sizes you can buy now, exactly as the owner entered them. */
  kind: string; sizes: string; line: string;
};
export type Notes = { name: string; brand: string; href: string; top: string[]; heart: string[]; base: string[] };

const list = (text: string) => text.split(/[,\n]/).map((n) => n.trim()).filter(Boolean).slice(0, 6);
const firstSentence = (text: string) => text.trim().match(/^[\s\S]*?[.!?](?=\s|$)/)?.[0] ?? text.trim();

const notesOf = (p: Product): Notes => ({ name: p.name, brand: p.brand, href: `/product/${p.slug}`, top: list(p.top_notes), heart: list(p.middle_notes), base: list(p.base_notes) });

export async function fromStore() {
  const { products, settings, categories, pages } = await getShop();
  const featuredFirst = [...products.filter((p) => p.featured), ...products.filter((p) => !p.featured)];
  const picked = featuredFirst.filter((p) => p.images[0] && productInStock(p)).slice(0, 4);
  const number = settings.wa_number.replace(/\D+/g, '');
  const legal = (slug: string) => /policy|terms|privacy|return|refund/.test(slug);
  const page = (p: { slug: string; title: string }): Link => ({ href: `/${p.slug}`, label: p.title });

  return {
    perfumes: picked.map((p): Perfume => ({
      name: p.name, brand: p.brand, href: `/product/${p.slug}`,
      price: `${minPrice(p) === maxPrice(p) ? '' : 'From '}${rupees(minPrice(p))}`,
      kind: p.concentration, sizes: p.sizes.filter(inStock).map((s) => s.label).join(', '), line: firstSentence(p.summary),
      small: imageUrl(p.images[0], 600), large: imageUrl(p.images[0], 1400),
    })),
    /** Only a perfume whose top, heart and base notes are all filled in can tell the whole story. */
    notes: [...picked, ...featuredFirst].map(notesOf).find((n) => n.top.length && n.heart.length && n.base.length) ?? null,
    about: settings.about_text.trim(),
    collections: categories.map((c): Link => ({ href: `/collections/${c.slug}`, label: c.name })),
    help: pages.filter((p) => !legal(p.slug)).map(page),
    legal: pages.filter((p) => legal(p.slug)).map(page),
    whatsapp: number ? waUrl(number, settings.wa_general) : '',
    contact: { phone: settings.phone, email: settings.email, address: settings.address, hours: settings.hours },
    social: [['Instagram', settings.instagram], ['Facebook', settings.facebook], ['YouTube', settings.youtube]]
      .map(([label, url]) => ({ label, href: safeUrl(url) })).filter((l) => l.href),
  };
}
