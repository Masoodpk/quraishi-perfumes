'use client';
import Link from 'next/link';
import { useEffect, useState, useTransition } from 'react';
import { saveProduct, type ProductInput } from '@/app/admin/actions';
import type { Category, Product } from '@/lib/types';
import { Photos } from './photos';

const GENDERS = ['Men', 'Women', 'Unisex'];
const FAMILIES = ['Woody', 'Floral', 'Oriental', 'Musk', 'Fresh', 'Citrus', 'Spicy', 'Aquatic', 'Sweet'];
const CONCENTRATIONS = ['Attar', 'Parfum', 'Eau de Parfum', 'Eau de Toilette', 'Eau de Cologne', 'Body Mist'];

type Row = ProductInput['sizes'][number] & { key: string };
const newRow = (): Row => ({ key: Math.random().toString(36).slice(2), id: '', label: '', price: '', sale_price: '', stock: '' });
const str = (n: number | null) => (n === null ? '' : String(n));

export function ProductEditor({ product: p, categories, brands }: { product?: Product; categories: Category[]; brands: string[] }) {
  const [f, setF] = useState({
    name: p?.name ?? '', brand: p?.brand ?? '', summary: p?.summary ?? '', description: p?.description ?? '',
    gender: p?.gender ?? '', family: p?.family ?? '', concentration: p?.concentration ?? '',
    top_notes: p?.top_notes ?? '', middle_notes: p?.middle_notes ?? '', base_notes: p?.base_notes ?? '',
    images: p?.images ?? [], featured: p?.featured ?? false, published: p?.published ?? true, categories: p?.categories ?? [],
  });
  const [sizes, setSizes] = useState<Row[]>(() =>
    p ? p.sizes.map((s) => ({ key: s.id, id: s.id, label: s.label, price: String(s.price), sale_price: str(s.sale_price), stock: str(s.stock) })) : [{ ...newRow(), key: 'first' }],
  );
  const [error, setError] = useState('');
  const [dirty, setDirty] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, start] = useTransition();

  const set = (change: Partial<typeof f>) => {
    setF((old) => ({ ...old, ...change }));
    setDirty(true);
  };
  const setSize = (key: string, change: Partial<Row>) => {
    setSizes((old) => old.map((s) => (s.key === key ? { ...s, ...change } : s)));
    setDirty(true);
  };

  useEffect(() => {
    if (!dirty || saving) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty, saving]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const odd = sizes.find((s) => s.sale_price.trim() && Number(s.sale_price) < Number(s.price) * 0.2);
    if (odd && !confirm(`Customers will pay only ₹${odd.sale_price.trim()} for ${odd.label || 'this perfume'} instead of ₹${odd.price.trim()}. Is that right?\n\nIf there is no offer, press Cancel and empty the offer price.`)) return;
    start(async () => {
      try {
        const r = await saveProduct({ id: p?.id ?? '', ...f, sizes: sizes.map(({ key: _key, ...s }) => s) });
        if (r && !r.ok) setError(r.message);
      } catch (err) {
        if (err && typeof err === 'object' && 'digest' in err) throw err; // Next.js moving to the next page
        setError('This could not be saved. Check your connection and try again.');
      }
    });
  };

  const input = (key: 'name' | 'brand' | 'top_notes' | 'middle_notes' | 'base_notes', label: string, more: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="ad-field">
      <label htmlFor={`p-${key}`}>{label}</label>
      <input id={`p-${key}`} value={f[key]} onChange={(e) => set({ [key]: e.target.value })} {...more} />
    </div>
  );
  const choice = (key: 'gender' | 'family' | 'concentration', label: string, options: string[]) => (
    <div className="ad-field">
      <label htmlFor={`p-${key}`}>{label}</label>
      <select id={`p-${key}`} value={f[key]} onChange={(e) => set({ [key]: e.target.value })}>
        <option value="">Not set</option>
        {[...new Set([...options, ...(f[key] ? [f[key]] : [])])].map((o) => <option key={o}>{o}</option>)}
      </select>
    </div>
  );

  return (
    <form className="ad-form" onSubmit={submit}>
      <section className="ad-card">
        <h2>Photos</h2>
        <Photos value={f.images} onChange={(images) => set({ images })} folder="products" max={10} onBusy={setUploading} />
      </section>

      <section className="ad-card">
        <h2>Perfume</h2>
        {input('name', 'Name', { required: true, maxLength: 140 })}
        {input('brand', 'Brand (optional)', { list: 'brands', maxLength: 80 })}
        <datalist id="brands">{brands.map((b) => <option key={b} value={b} />)}</datalist>
        <fieldset className="ad-field">
          <legend>Categories</legend>
          <div className="ad-checks">
            {categories.map((c) => (
              <label key={c.id}>
                <input type="checkbox" checked={f.categories.includes(c.id)} onChange={(e) => set({ categories: e.target.checked ? [...f.categories, c.id] : f.categories.filter((x) => x !== c.id) })} />
                {c.name}
              </label>
            ))}
          </div>
        </fieldset>
      </section>

      <section className="ad-card">
        <h2>Sizes and prices</h2>
        <p className="ad-help">Leave stock empty if you do not count bottles. Enter 0 to show “Sold out”. Offer price is the full amount the customer pays, not the discount. Leave it empty if there is no offer.</p>
        {sizes.map((s, i) => (
          <div className="ad-size" key={s.key} role="group" aria-label={`Size ${i + 1}`}>
            <label>Size<input value={s.label} placeholder="50ml" maxLength={40} onChange={(e) => setSize(s.key, { label: e.target.value })} /></label>
            <label>Price ₹<input value={s.price} inputMode="numeric" required onChange={(e) => setSize(s.key, { price: e.target.value })} /></label>
            <label>Offer price ₹<input value={s.sale_price} inputMode="numeric" placeholder="None" onChange={(e) => setSize(s.key, { sale_price: e.target.value })} /></label>
            <label>Stock<input value={s.stock} inputMode="numeric" placeholder="Not counted" onChange={(e) => setSize(s.key, { stock: e.target.value })} /></label>
            {sizes.length > 1 && (
              <button type="button" className="ad-delete" onClick={() => { setSizes(sizes.filter((x) => x.key !== s.key)); setDirty(true); }}>Remove size</button>
            )}
          </div>
        ))}
        <button type="button" className="qp-btn qp-btn--outline qp-btn--sm" onClick={() => setSizes([...sizes, newRow()])}>Add another size</button>
      </section>

      <section className="ad-card">
        <h2>Description</h2>
        <div className="ad-field"><label htmlFor="p-summary">Short description</label><textarea id="p-summary" rows={3} maxLength={400} value={f.summary} onChange={(e) => set({ summary: e.target.value })} /></div>
        <div className="ad-field"><label htmlFor="p-description">Full description (optional)</label><textarea id="p-description" rows={6} maxLength={5000} value={f.description} onChange={(e) => set({ description: e.target.value })} /></div>
      </section>

      <section className="ad-card">
        <h2>Fragrance details</h2>
        <div className="ad-grid">
          {choice('gender', 'For', GENDERS)}
          {choice('family', 'Fragrance type', FAMILIES)}
          {choice('concentration', 'Concentration', CONCENTRATIONS)}
          {input('top_notes', 'Top notes', { placeholder: 'Bergamot, Saffron', maxLength: 200 })}
          {input('middle_notes', 'Middle notes', { placeholder: 'Rose, Jasmine', maxLength: 200 })}
          {input('base_notes', 'Base notes', { placeholder: 'Amber, Musk', maxLength: 200 })}
        </div>
      </section>

      <section className="ad-card">
        <h2>Where it shows</h2>
        <div className="ad-checks">
          <label><input type="checkbox" checked={f.published} onChange={(e) => set({ published: e.target.checked })} /> Show in the shop</label>
          <label><input type="checkbox" checked={f.featured} onChange={(e) => set({ featured: e.target.checked })} /> Feature on the homepage</label>
        </div>
      </section>

      <div className="ad-savebar">
        {error && <p className="ad-msg is-bad" role="alert">{error}</p>}
        <Link className="qp-btn qp-btn--outline" href="/admin">Cancel</Link>
        <button className="qp-btn qp-btn--dark" type="submit" disabled={saving || uploading}>{saving ? 'Saving…' : uploading ? 'Uploading…' : 'Save perfume'}</button>
      </div>
    </form>
  );
}
