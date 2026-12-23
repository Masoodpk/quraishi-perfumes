import 'server-only';
import { cache } from 'react';
import { SUPABASE_KEY, SUPABASE_URL, isConfigured } from './env';
import { mergeSettings, type Settings } from './settings';
import type { Category, Page, Product } from './types';

export const SHOP_TAG = 'shop';

export type Shop = { settings: Settings; categories: Category[]; pages: Page[]; products: Product[] };
type RawShop = Omit<Shop, 'settings'> & { settings: Record<string, unknown> };

export const toShop = (raw: RawShop): Shop => ({ ...raw, settings: mergeSettings(raw.settings) });

/**
 * The published shop. Kept in the Next.js cache, so visitors rarely touch the
 * database; every save in the admin clears it at once (SHOP_TAG).
 */
export const getShop = cache(async (): Promise<Shop> => {
  if (!isConfigured) return toShop({ settings: {}, categories: [], pages: [], products: [] });

  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/shop_data`, {
    headers: { apikey: SUPABASE_KEY },
    next: { tags: [SHOP_TAG], revalidate: 3600 },
  });
  if (!res.ok) {
    const hint = res.status === 404 ? ' Run supabase/setup.sql in the Supabase SQL Editor first.' : '';
    throw new Error(`Supabase answered ${res.status} while loading the shop.${hint}`);
  }
  return toShop(await res.json());
});
