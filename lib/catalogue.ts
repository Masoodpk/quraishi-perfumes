import { inStock, maxPrice, minPrice, onSale, productInStock } from './pricing';
import type { Shop } from './shop';
import type { Product } from './types';

export const PER_PAGE = 12;

export const SORTS = {
  '': 'Recommended',
  new: 'Newest first',
  price: 'Price: low to high',
  'price-desc': 'Price: high to low',
} as const;
export type Sort = keyof typeof SORTS;

export type Filters = {
  q: string; cat: string; brand: string; gender: string; family: string; conc: string;
  min: string; max: string; sale: string; featured: string; sort: Sort; page: number;
};
export type SearchParams = Record<string, string | string[] | undefined>;

export function readFilters(sp: SearchParams, cat = ''): Filters {
  const one = (k: string) => {
    const v = sp[k];
    return ((Array.isArray(v) ? v[0] : v) ?? '').trim().slice(0, 100);
  };
  const num = (k: string) => (/^\d{1,7}$/.test(one(k)) ? one(k) : '');
  const sort = one('sort');
  return {
    q: one('q'), cat: one('cat') || cat, brand: one('brand'), gender: one('gender'), family: one('family'), conc: one('conc'),
    min: num('min'), max: num('max'), sale: one('sale') ? '1' : '', featured: one('featured') ? '1' : '',
    sort: Object.hasOwn(SORTS, sort) ? (sort as Sort) : '',
    page: Math.max(1, Number(num('page')) || 1),
  };
}

/** Address for a filtered list, leaving out everything that is empty. */
export function filterUrl(f: Filters, change: Partial<Filters> = {}): string {
  const next = { ...f, page: 1, ...change };
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(next)) if (v && !(k === 'page' && v === 1)) q.set(k, String(v));
  const s = q.toString();
  return s ? `/shop?${s}` : '/shop';
}

export const activeCount = (f: Filters) =>
  [f.q, f.cat, f.brand, f.gender, f.family, f.conc, f.min || f.max, f.sale, f.featured].filter(Boolean).length;

export function filterProducts(shop: Shop, f: Filters): Product[] {
  const words = f.q.toLowerCase().split(/\s+/).filter(Boolean);
  const catId = f.cat ? shop.categories.find((c) => c.slug === f.cat)?.id ?? 'none' : '';
  const min = f.min ? Number(f.min) : 0;
  const max = f.max ? Number(f.max) : Infinity;

  const list = shop.products.filter((p) => {
    if (catId && !p.categories.includes(catId)) return false;
    if (f.brand && p.brand !== f.brand) return false;
    if (f.gender && p.gender !== f.gender) return false;
    if (f.family && p.family !== f.family) return false;
    if (f.conc && p.concentration !== f.conc) return false;
    if (f.sale && !onSale(p)) return false;
    if (f.featured && !p.featured) return false;
    if (minPrice(p) > max || maxPrice(p) < min) return false;
    const text = [p.name, p.brand, p.gender, p.family, p.concentration, p.top_notes, p.middle_notes, p.base_notes, p.summary]
      .join(' ')
      .toLowerCase();
    return words.every((w) => text.includes(w));
  });

  if (f.sort === 'new') list.sort((a, b) => b.created_at.localeCompare(a.created_at));
  if (f.sort === 'price') list.sort((a, b) => minPrice(a) - minPrice(b));
  if (f.sort === 'price-desc') list.sort((a, b) => minPrice(b) - minPrice(a));
  // "Recommended": featured first, sold out last.
  if (f.sort === '') list.sort((a, b) => Number(productInStock(b)) - Number(productInStock(a)) || Number(b.featured) - Number(a.featured));
  return list;
}

export const newest = (products: Product[], n = 4) =>
  [...products].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, n);

/** Distinct values that at least one perfume uses, for the filter menus. */
export const valuesOf = (products: Product[], key: 'brand' | 'gender' | 'family' | 'concentration') =>
  [...new Set(products.map((p) => p[key]).filter(Boolean))].sort((a, b) => a.localeCompare(b));

export function relatedTo(shop: Shop, p: Product): { related: Product[]; recommended: Product[] } {
  const others = shop.products.filter((x) => x.id !== p.id && x.sizes.some(inStock));
  const related = others.filter((x) => x.categories.some((c) => p.categories.includes(c))).slice(0, 4);
  const recommended = others.filter((x) => p.family && x.family === p.family && !related.includes(x)).slice(0, 4);
  return { related, recommended };
}

/** Every scent note in the shop, most used first. */
export function notesOf(products: Product[], n = 14): string[] {
  const seen = new Map<string, { name: string; count: number }>();
  for (const p of products) {
    for (const raw of [p.top_notes, p.middle_notes, p.base_notes].join(',').split(/[,;/]/)) {
      const name = raw.trim();
      if (!name || name.length > 24) continue;
      const k = name.toLowerCase();
      seen.set(k, { name: seen.get(k)?.name ?? name, count: (seen.get(k)?.count ?? 0) + 1 });
    }
  }
  return [...seen.values()].sort((a, b) => b.count - a.count).slice(0, n).map((x) => x.name);
}
