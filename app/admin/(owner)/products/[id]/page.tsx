import { notFound } from 'next/navigation';
import { deleteProduct } from '@/app/admin/actions';
import { DeleteButton } from '@/components/admin/form';
import { ProductEditor } from '@/components/admin/product-editor';
import { getOwnerShop } from '@/lib/admin-shop';
import { valuesOf } from '@/lib/catalogue';

export default async function EditPerfume({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { categories, products } = await getOwnerShop();
  const p = products.find((x) => x.id === id);
  if (!p) notFound();
  return (
    <>
      <div className="ad-head"><h1>{p.name}</h1>{p.published && <a className="qp-link" href={`/product/${p.slug}`} target="_blank">View in shop</a>}</div>
      <ProductEditor product={p} categories={categories} brands={valuesOf(products, 'brand')} />
      <p className="ad-danger"><DeleteButton action={deleteProduct.bind(null, p.id)} question={`Delete ${p.name} and its photos? This cannot be undone.`} label="Delete this perfume" /></p>
    </>
  );
}
