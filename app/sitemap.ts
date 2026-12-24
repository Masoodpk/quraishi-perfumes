import type { MetadataRoute } from 'next';
import { getShop } from '@/lib/shop';
import { siteUrl, STORE_HOME } from '@/lib/site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { products, categories, pages } = await getShop();
  const base = siteUrl();
  return [
    ...['', STORE_HOME, '/shop', '/collections', '/contact-us', ...categories.map((c) => `/collections/${c.slug}`), ...pages.map((p) => `/${p.slug}`)].map((u) => ({ url: base + u })),
    ...products.map((p) => ({ url: `${base}/product/${p.slug}`, lastModified: p.updated_at })),
  ];
}
