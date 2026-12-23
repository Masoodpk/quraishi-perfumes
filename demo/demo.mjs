/**
 * Placeholder perfumes, so the design can be shown before the real ones are ready.
 * They are NOT real products. Remove them before launch: npm run demo:remove
 */
import { readFile } from 'node:fs/promises';
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !key) {
  console.error('Fill in .env.local first (see docs/SETUP.md).');
  process.exit(1);
}

// Sign in as the shop owner. The password is not shown or stored.
let hide = false;
const output = new Writable({ write: (chunk, enc, done) => { if (!hide) process.stdout.write(chunk, enc); done(); } });
const ask = createInterface({ input: process.stdin, output, terminal: process.stdin.isTTY });
const lines = ask[Symbol.asyncIterator]();
process.stdout.write('Owner email: ');
const email = ((await lines.next()).value ?? '').trim();
process.stdout.write('Owner password (hidden): ');
hide = true;
const password = (await lines.next()).value ?? '';
hide = false;
ask.close();
console.log();

const stop = (what, error) => {
  console.error(`${what}: ${error.message}`);
  process.exit(1);
};

const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const login = await db.auth.signInWithPassword({ email, password });
if (login.error) stop('Sign in failed', login.error);
const { data: owner } = await db.rpc('is_admin');
if (owner !== true) stop('Stopped', new Error('this account is not the shop owner (docs/SETUP.md, step 3)'));

const { data: shop, error } = await db.rpc('shop_data');
if (error) stop('The shop could not be read', error);
const isDemo = (p) => p.slug.startsWith('demo-') && p.name.startsWith('Demo ');

if (process.argv[2] === 'remove') {
  const demo = shop.products.filter(isDemo);
  for (const p of demo) {
    const { error: e } = await db.from('products').delete().eq('id', p.id);
    if (e) stop(p.name, e);
    await db.storage.from('shop').remove(p.images.flatMap((i) => [`${i}-600.jpg`, `${i}-1400.jpg`]));
  }
  console.log(`${demo.length} demo perfumes removed. The website shows the change within an hour, or at once after any save in the admin.`);
  process.exit(0);
}

const U = 'unisex-perfumes', M = 'mens-perfumes', W = 'womens-perfumes', A = 'attars';
// name, categories, brand, gender, family, concentration, sizes [label, price, offer price, stock], notes, featured
const PERFUMES = [
  ['Rose Royale', [U], 'House', 'Unisex', 'Oriental', 'Parfum', [['50ml', 2499, null, 12], ['100ml', 3999, null, 12]], ['Saffron, Bergamot', 'Rose, Sandalwood', 'Amber, Musk'], true],
  ['Amber Noir', [M], 'House', 'Men', 'Woody', 'Eau de Parfum', [['100ml', 1899, 1499, 8]], ['Black pepper, Cardamom', 'Cedar, Leather', 'Amber, Vetiver'], true],
  ['Rose Elixir', [W], 'Atelier', 'Women', 'Floral', 'Eau de Parfum', [['50ml', 1699, null, 15]], ['Pink pepper, Lychee', 'Damask rose, Peony', 'White musk, Vanilla'], true],
  ['Musk Blanc', [U, A], 'Atelier', 'Unisex', 'Musk', 'Attar', [['6ml', 799, null, 20], ['12ml', 1399, null, 0]], ['Aldehydes', 'White musk, Iris', 'Sandalwood'], false],
  ['Citrus Vert', [M], 'House', 'Men', 'Citrus', 'Eau de Toilette', [['100ml', 1299, 999, 3]], ['Lime, Mint', 'Green tea, Neroli', 'Cedar'], false],
  ['Sandal Heritage', [A], 'House', 'Unisex', 'Woody', 'Attar', [['12ml', 1199, null, 9]], ['Cardamom', 'Sandalwood, Rose', 'Amber'], false],
  ['Velvet Jasmine', [W], 'Atelier', 'Women', 'Floral', 'Parfum', [['50ml', 2899, null, 0]], ['Mandarin', 'Jasmine sambac, Tuberose', 'Sandalwood, Tonka'], false],
  ['Midnight Leather', [M], 'House', 'Men', 'Woody', 'Eau de Parfum', [['100ml', 2199, null, 6]], ['Saffron, Nutmeg', 'Cedar, Patchouli', 'Leather, Musk'], false],
  ['Ivory Bloom', [W], 'Atelier', 'Women', 'Fresh', 'Eau de Toilette', [['50ml', 1399, null, null]], ['Pear, Bergamot', 'Freesia, Orange blossom', 'Cedar, Musk'], false],
  ['Desert Spice', [U], 'House', 'Unisex', 'Spicy', 'Eau de Parfum', [['100ml', 1799, null, 11]], ['Cinnamon, Saffron', 'Incense, Rose', 'Sandalwood, Amber'], false],
  ['Discovery Gift Set', [U], 'House', 'Unisex', 'Oriental', 'Eau de Parfum', [['', 3499, 2999, 5]], ['', '', ''], true],
  ['Aqua Breeze', [U], 'Atelier', 'Unisex', 'Aquatic', 'Eau de Cologne', [['100ml', 899, null, 18]], ['Sea salt, Lemon', 'Lavender', 'Driftwood'], false],
];

for (const [short, cats, house, gender, family, concentration, sizes, notes, featured] of PERFUMES) {
  const name = `Demo ${short}`;
  const slug = name.toLowerCase().replaceAll(' ', '-');
  if (shop.products.some((p) => p.slug === slug)) continue;

  const images = [];
  for (const file of [slug, `${slug}-detail`]) {
    const path = `products/${crypto.randomUUID()}`;
    for (const width of [1400, 600]) {
      const body = await readFile(new URL(`./images/${file}-${width}.jpg`, import.meta.url));
      const { error: e } = await db.storage.from('shop').upload(`${path}-${width}.jpg`, body, { contentType: 'image/jpeg', cacheControl: '31536000' });
      if (e) stop(`Photo for ${name}`, e);
    }
    images.push(path);
  }

  const { error: e } = await db.rpc('save_product', {
    p: {
      name, slug, images, gender, family, concentration, featured, published: true, brand: `Demo ${house}`,
      summary: 'Placeholder perfume for testing the website design. Replace with a real product.',
      description: 'This is demo text for a test product. It shows how a fragrance description looks on the page.\n\nDescribe the character of the perfume here: how it opens, how it settles and when it is best worn.',
      top_notes: notes[0], middle_notes: notes[1], base_notes: notes[2],
      categories: shop.categories.filter((c) => cats.includes(c.slug)).map((c) => c.id),
      sizes: sizes.map(([label, price, sale_price, stock]) => ({ label, price, sale_price, stock })),
    },
  });
  if (e) stop(name, e);
  console.log(`Added ${name}`);
}
console.log('Done. The website shows the change within an hour, or at once after any save in the admin.');
