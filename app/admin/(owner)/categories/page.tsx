import { deleteCategory, saveCategory } from '@/app/admin/actions';
import { AdminForm, DeleteButton } from '@/components/admin/form';
import { PhotoField } from '@/components/admin/photos';
import { getOwnerShop } from '@/lib/admin-shop';
import type { Category } from '@/lib/types';

function Fields({ c, sort }: { c?: Category; sort: number }) {
  const id = c?.id ?? 'new';
  return (
    <>
      <input type="hidden" name="id" value={c?.id ?? ''} />
      <div className="ad-field"><label htmlFor={`n-${id}`}>Name</label><input id={`n-${id}`} name="name" defaultValue={c?.name} required maxLength={80} /></div>
      <div className="ad-field"><label htmlFor={`d-${id}`}>Description (optional)</label><textarea id={`d-${id}`} name="description" rows={2} maxLength={600} defaultValue={c?.description} /></div>
      <div className="ad-field"><label htmlFor={`s-${id}`}>Position in the menu</label><input id={`s-${id}`} name="sort" type="number" inputMode="numeric" min={0} max={999} defaultValue={c?.sort ?? sort} /></div>
      <div className="ad-field"><span className="ad-label">Photo</span><PhotoField name="image" value={c?.image ?? ''} folder="categories" /></div>
    </>
  );
}

export default async function Categories() {
  const { categories, products } = await getOwnerShop();
  return (
    <>
      <div className="ad-head"><h1>Categories</h1></div>
      {categories.map((c) => (
        <details className="ad-card" key={c.id}>
          <summary>{c.name} <small>{products.filter((p) => p.categories.includes(c.id)).length} perfumes</small></summary>
          <AdminForm action={saveCategory}><Fields c={c} sort={c.sort} /></AdminForm>
          <p className="ad-danger"><DeleteButton action={deleteCategory.bind(null, c.id)} question={`Delete the category ${c.name}? Its perfumes stay in the shop.`} label="Delete this category" /></p>
        </details>
      ))}
      <details className="ad-card" key={`new-${categories.length}`}>
        <summary>+ Add a category</summary>
        <AdminForm action={saveCategory} button="Add category"><Fields sort={categories.length + 1} /></AdminForm>
      </details>
    </>
  );
}
