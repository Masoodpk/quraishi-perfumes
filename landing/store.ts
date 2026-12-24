import 'server-only';
import { imageUrl } from '@/lib/images';
import { maxPrice, minPrice, productInStock, rupees } from '@/lib/pricing';
import { getShop } from '@/lib/shop';
import { siteUrl, STORE_HOME } from '@/lib/site';
import { waUrl } from '@/lib/whatsapp';

/**
 * The only file in this folder that knows the store exists.
 * To move the landing page to a project of its own, replace this file: give the
 * links full addresses (https://shop...) and load the perfumes from there.
 */
export const links = { store: STORE_HOME, all: '/shop' };
export { siteUrl };

export type Perfume = { name: string; brand: string; href: string; price: string; small: string; large: string };

export async function fromStore(): Promise<{ perfumes: Perfume[]; whatsapp: string }> {
  const { products, settings } = await getShop();
  const shown = products.filter((p) => p.images[0] && productInStock(p));
  const picked = [...shown.filter((p) => p.featured), ...shown.filter((p) => !p.featured)].slice(0, 4);
  return {
    whatsapp: settings.wa_number.replace(/\D+/g, '') ? waUrl(settings.wa_number, settings.wa_general) : '',
    perfumes: picked.map((p) => ({
      name: p.name, brand: p.brand, href: `/product/${p.slug}`,
      price: `${minPrice(p) === maxPrice(p) ? '' : 'From '}${rupees(minPrice(p))}`,
      small: imageUrl(p.images[0], 600), large: imageUrl(p.images[0], 1400),
    })),
  };
}
