import { ProductEditor } from '@/components/admin/product-editor';
import { getOwnerShop } from '@/lib/admin-shop';
import { valuesOf } from '@/lib/catalogue';

export default async function NewPerfume() {
  const { categories, products } = await getOwnerShop();
  return <><div className="ad-head"><h1>Add perfume</h1></div><ProductEditor categories={categories} brands={valuesOf(products, 'brand')} /></>;
}
