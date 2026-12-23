import { SUPABASE_URL } from './env';

/**
 * Each uploaded photo is stored twice, "<path>-600.jpg" and "<path>-1400.jpg".
 * The database keeps only "<path>". Phones download the small one, which saves
 * data for customers and keeps the free Supabase download allowance low.
 */
export const IMAGE_SIZES = [600, 1400] as const;

export const imageFiles = (path: string) => IMAGE_SIZES.map((w) => `${path}-${w}.jpg`);

export function imageUrl(path: string, width: (typeof IMAGE_SIZES)[number]): string {
  return `${SUPABASE_URL}/storage/v1/object/public/shop/${path}-${width}.jpg`;
}
