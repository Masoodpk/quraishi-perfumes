'use server';
import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import type { SupabaseClient } from '@supabase/supabase-js';
import { isConfigured } from '@/lib/env';
import { imageFiles } from '@/lib/images';
import { safeUrl, SETTING_FIELDS } from '@/lib/settings';
import { SHOP_TAG } from '@/lib/shop';
import { requireOwner, sessionClient } from '@/lib/supabase/server';

export type Result = { ok: boolean; message: string; at?: number } | null;

const ok = (message: string): Result => ({ ok: true, message, at: Date.now() });
const fail = (message: string): Result => ({ ok: false, message, at: Date.now() });

function dbError(e: { code?: string; message: string }): Result {
  console.error('Admin save failed:', e.code, e.message);
  if (e.code === 'P0001') return fail(e.message); // our own messages from setup.sql
  if (e.code === '42501') return fail('You are not signed in as the shop owner. Sign in again.');
  if (e.code === '23505') return fail('That name is already used. Choose a different one.');
  return fail('This could not be saved. Check your connection and try again.');
}

const text = (v: unknown, max: number) => String(v ?? '').replace(/\r\n?/g, '\n').trim().slice(0, max);
const slugify = (name: string, fallback: string) =>
  name.normalize('NFKD').toLowerCase().replace(/['’\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80).replace(/-$/, '') || fallback;

/** Photo paths are always "<folder>/<random id>", as made by the uploader. */
const isPhoto = (v: unknown): v is string => typeof v === 'string' && /^[a-z]+\/[a-z0-9-]{1,80}$/.test(v);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function removePhotos(db: SupabaseClient, paths: string[]) {
  const files = paths.filter(isPhoto).flatMap(imageFiles);
  if (!files.length) return;
  const { error } = await db.storage.from('shop').remove(files);
  if (error) console.error('Old photos were not deleted:', error.message); // the save itself worked
}

/* ---------- Sign in ---------- */

export async function signIn(_: Result, form: FormData): Promise<Result> {
  if (!isConfigured) return fail('Supabase is not connected yet. Follow docs/SETUP.md.');
  const db = await sessionClient();
  const { error } = await db.auth.signInWithPassword({ email: text(form.get('email'), 254), password: String(form.get('password') ?? '') });
  if (error) {
    return fail(error.status === 400 ? 'The email or password is not correct.' : 'Sign in is not working right now. Try again in a minute.');
  }
  const { data: owner } = await db.rpc('is_admin');
  if (owner !== true) {
    await db.auth.signOut();
    return fail('This account is not the shop owner.');
  }
  redirect('/admin');
}

export async function signOut() {
  const db = await sessionClient();
  await db.auth.signOut();
  redirect('/admin/login');
}

export async function changePassword(_: Result, form: FormData): Promise<Result> {
  const { db, email } = await requireOwner();
  const next = String(form.get('next') ?? '');
  if (next.length < 10) return fail('Use at least 10 characters.');
  if (next !== form.get('repeat')) return fail('The two new passwords are not the same.');
  const check = await db.auth.signInWithPassword({ email, password: String(form.get('current') ?? '') });
  if (check.error) return fail('Your current password is not correct.');
  const { error } = await db.auth.updateUser({ password: next });
  return error ? fail(error.message) : ok('Your password is changed.');
}

/* ---------- Perfumes ---------- */

export type ProductInput = {
  id: string; name: string; brand: string; summary: string; description: string; gender: string; family: string; concentration: string;
  top_notes: string; middle_notes: string; base_notes: string; images: string[]; featured: boolean; published: boolean; categories: string[];
  sizes: { id: string; label: string; price: string; sale_price: string; stock: string }[];
};

export async function saveProduct(input: ProductInput): Promise<Result> {
  const { db } = await requireOwner();

  const name = text(input.name, 140);
  if (!name) return fail('Give the perfume a name.');
  if (!Array.isArray(input.sizes) || !input.sizes.length) return fail('Add at least one size with a price.');

  const whole = (v: string) => (/^\d{1,7}$/.test(v.trim()) ? Number(v) : null);
  const sizes = [];
  const labels = new Set<string>();
  for (const s of input.sizes) {
    const label = text(s.label, 40);
    const what = label || 'this perfume';
    const price = whole(s.price);
    const sale = whole(s.sale_price);
    const stock = whole(s.stock);
    if (input.sizes.length > 1 && !label) return fail('Give every size a name, for example 50ml.');
    if (labels.has(label.toLowerCase())) return fail(`The size ${label} is there twice.`);
    labels.add(label.toLowerCase());
    if (!price) return fail(`Enter a price in whole rupees for ${what}.`);
    if (s.sale_price.trim() && sale === null) return fail(`The offer price for ${what} must be a whole number.`);
    if (sale !== null && sale >= price) return fail(`The offer price for ${what} must be lower than the normal price.`);
    if (s.stock.trim() && stock === null) return fail(`The stock for ${what} must be a whole number, or empty.`);
    sizes.push({ id: UUID.test(s.id) ? s.id : null, label, price, sale_price: sale, stock });
  }

  const id = UUID.test(input.id) ? input.id : null;
  const images = input.images.filter(isPhoto).slice(0, 10);
  const before = id ? (await db.from('products').select('images').eq('id', id).maybeSingle()).data?.images ?? [] : [];

  const { error } = await db.rpc('save_product', {
    p: {
      id, name, slug: slugify(name, 'perfume'), images, sizes,
      brand: text(input.brand, 80), summary: text(input.summary, 400), description: text(input.description, 5000),
      gender: text(input.gender, 40), family: text(input.family, 40), concentration: text(input.concentration, 40),
      top_notes: text(input.top_notes, 200), middle_notes: text(input.middle_notes, 200), base_notes: text(input.base_notes, 200),
      featured: !!input.featured, published: !!input.published, categories: input.categories.filter((c) => UUID.test(c)),
    },
  });
  if (error) return dbError(error);

  updateTag(SHOP_TAG);
  await removePhotos(db, before.filter((i: string) => !images.includes(i)));
  redirect('/admin?saved=1');
}

export async function deleteProduct(id: string): Promise<Result> {
  const { db } = await requireOwner();
  const { data, error } = await db.from('products').delete().eq('id', id).select('images').maybeSingle();
  if (error) return dbError(error);
  updateTag(SHOP_TAG);
  await removePhotos(db, data?.images ?? []);
  redirect('/admin?deleted=1');
}

/* ---------- Categories ---------- */

export async function saveCategory(_: Result, form: FormData): Promise<Result> {
  const { db } = await requireOwner();
  const id = String(form.get('id') ?? '');
  const name = text(form.get('name'), 80);
  if (!name) return fail('Give the category a name.');
  const image = form.get('image');
  const row = {
    name, description: text(form.get('description'), 600), image: isPhoto(image) ? image : '',
    sort: Math.min(999, Math.max(0, Math.trunc(Number(form.get('sort'))) || 0)),
  };

  if (!id) {
    const { error } = await db.from('categories').insert({ ...row, slug: slugify(name, 'collection') });
    if (error) return dbError(error);
    updateTag(SHOP_TAG);
    return ok(`${name} is added.`);
  }
  const old = await db.from('categories').select('image').eq('id', id).maybeSingle();
  const { error } = await db.from('categories').update(row).eq('id', id);
  if (error) return dbError(error);
  updateTag(SHOP_TAG);
  if (old.data?.image && old.data.image !== row.image) await removePhotos(db, [old.data.image]);
  return ok('Saved.');
}

export async function deleteCategory(id: string): Promise<Result> {
  const { db } = await requireOwner();
  const { data, error } = await db.from('categories').delete().eq('id', id).select('image').maybeSingle();
  if (error) return dbError(error);
  updateTag(SHOP_TAG);
  if (data?.image) await removePhotos(db, [data.image]);
  return ok('Category deleted. Its perfumes are still in the shop.');
}

/* ---------- Settings and pages ---------- */

export async function saveSettings(_: Result, form: FormData): Promise<Result> {
  const { db } = await requireOwner();
  const patch: Record<string, string | boolean> = {};
  const sent = new Set(String(form.get('fields') ?? '').split(','));

  for (const f of SETTING_FIELDS) {
    if (!sent.has(f.key)) continue;
    const v = text(form.get(f.key), f.type === 'textarea' ? 2000 : 300);
    if (f.type === 'checkbox') patch[f.key] = form.get(f.key) === '1';
    else if (f.type === 'image') patch[f.key] = isPhoto(v) ? v : '';
    else if (f.type === 'digits') {
      const digits = v.replace(/\D+/g, '');
      if (digits && (digits.length < 11 || digits.length > 15)) return fail(`${f.label}: include the country code. In India that is 91 and then the 10-digit number.`);
      patch[f.key] = digits;
    } else if (f.type === 'url') {
      if (v && !safeUrl(v)) return fail(`${f.label}: start the link with https:// (or / for a page on this site).`);
      patch[f.key] = safeUrl(v);
    } else patch[f.key] = v;
  }

  const { data, error: readError } = await db.from('settings').select('data').eq('id', 1).maybeSingle();
  if (readError) return dbError(readError);
  const old: Record<string, unknown> = data?.data ?? {};
  const { error } = await db.from('settings').upsert({ id: 1, data: { ...old, ...patch } });
  if (error) return dbError(error);
  updateTag(SHOP_TAG);
  await removePhotos(db, SETTING_FIELDS.filter((f) => f.type === 'image' && f.key in patch && old[f.key] && old[f.key] !== patch[f.key]).map((f) => String(old[f.key])));
  return ok('Saved. The website is updated.');
}

export async function savePage(_: Result, form: FormData): Promise<Result> {
  const { db } = await requireOwner();
  const title = text(form.get('title'), 120);
  if (!title) return fail('Give the page a title.');
  const { error } = await db.from('pages').update({ title, body: text(form.get('body'), 20000) }).eq('slug', String(form.get('slug')));
  if (error) return dbError(error);
  updateTag(SHOP_TAG);
  return ok('Saved. The website is updated.');
}

export async function removeSubscriber(form: FormData) {
  const { db } = await requireOwner();
  await db.from('subscribers').delete().eq('email', String(form.get('email')));
  redirect('/admin/subscribers');
}
