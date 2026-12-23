import { minPrice } from '@/lib/pricing';
import { getShop } from '@/lib/shop';

export const dynamic = 'force-static';

/** Small list for search-as-you-type. Loaded only when a visitor opens the search. */
export async function GET() {
  const { products } = await getShop();
  return Response.json(products.map((p) => ({
    slug: p.slug, name: p.name, brand: p.brand, image: p.images[0] ?? '', price: minPrice(p),
    text: [p.name, p.brand, p.gender, p.family, p.concentration, p.top_notes, p.middle_notes, p.base_notes].join(' ').toLowerCase(),
  })));
}
