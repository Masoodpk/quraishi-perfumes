/**
 * Every shop setting: its starter value, and how the owner edits it.
 * The storefront and the admin form are both driven by this one list.
 */
export type FieldType = 'text' | 'textarea' | 'url' | 'email' | 'tel' | 'digits' | 'image' | 'category' | 'checkbox';
export type Field = { key: string; label: string; type: FieldType; value?: string | boolean; help?: string };
export type Group = { title: string; help?: string; fields: Field[] };

const promo = (n: number, v: { eyebrow: string; heading: string; text: string; btn: string }): Group => ({
  title: `Homepage: promo banner ${n}`,
  help: 'Leave the heading empty to hide this banner.',
  fields: [
    { key: `promo${n}_heading`, label: 'Heading', type: 'text', value: v.heading },
    { key: `promo${n}_eyebrow`, label: 'Small label', type: 'text', value: v.eyebrow },
    { key: `promo${n}_text`, label: 'Text', type: 'textarea', value: v.text },
    { key: `promo${n}_btn`, label: 'Button text', type: 'text', value: v.btn },
    { key: `promo${n}_url`, label: 'Button link', type: 'url', help: 'Leave empty to link to the shop.' },
    { key: `promo${n}_image`, label: 'Photo', type: 'image' },
  ],
});

const slide = (n: number): Group => ({
  title: `Homepage: extra banner ${n - 1}`,
  help: 'For an offer, a season or a new launch. Hidden until you add a photo. Wide photos with empty space on the left look best.',
  fields: [
    { key: `slide${n}_image`, label: 'Photo', type: 'image' },
    { key: `slide${n}_heading`, label: 'Heading', type: 'text' },
    { key: `slide${n}_text`, label: 'Text', type: 'textarea' },
    { key: `slide${n}_btn`, label: 'Button text', type: 'text', value: 'Discover' },
    { key: `slide${n}_url`, label: 'Button link', type: 'url', help: 'Leave empty to link to the shop.' },
  ],
});

export const SETTING_GROUPS: Group[] = [
  {
    title: 'WhatsApp and contact',
    fields: [
      { key: 'wa_number', label: 'WhatsApp number', type: 'digits', help: 'With country code, for example 919876543210. Orders open in a chat with this number.' },
      { key: 'wa_greeting', label: 'Order message greeting', type: 'text', value: 'Hello Quraishi Perfumes!', help: 'First line of every order message.' },
      { key: 'wa_general', label: 'General WhatsApp message', type: 'textarea', value: 'Hello Quraishi Perfumes! I would like to know more about your perfumes.', help: 'Used by the floating WhatsApp button and contact links.' },
      { key: 'phone', label: 'Phone number shown on the site', type: 'tel' },
      { key: 'email', label: 'Contact email', type: 'email' },
      { key: 'address', label: 'Shop address', type: 'textarea' },
      { key: 'hours', label: 'Business hours', type: 'textarea', help: 'For example: Mon to Sat, 10am to 9pm' },
    ],
  },
  {
    title: 'Ordering',
    fields: [
      { key: 'trust_points', label: 'Short facts beside the order button', type: 'textarea', help: 'One per line, up to 4, true facts only. For example: Delivery across India in 3 to 6 days' },
      { key: 'shipping_note', label: 'Shipping information', type: 'textarea', help: 'Shown on every perfume page.' },
      { key: 'card_wa', label: 'Show a WhatsApp button on every perfume in lists', type: 'checkbox', value: false },
    ],
  },
  {
    title: 'Announcement bar',
    fields: [
      { key: 'announce_text', label: 'Messages', type: 'textarea', value: 'Order in one message on WhatsApp\nNot sure what to choose? Ask us', help: 'One per line. Several lines take turns. Leave empty to hide the bar.' },
      { key: 'announce_url', label: 'Link (optional)', type: 'url' },
    ],
  },
  {
    title: 'Social media',
    fields: [
      { key: 'instagram', label: 'Instagram link', type: 'url' },
      { key: 'facebook', label: 'Facebook link', type: 'url' },
      { key: 'youtube', label: 'YouTube link', type: 'url' },
    ],
  },
  {
    title: 'Homepage: main banner',
    fields: [
      { key: 'hero_heading', label: 'Heading', type: 'text', value: 'The art of a lasting impression' },
      { key: 'hero_eyebrow', label: 'Small label', type: 'text', value: 'Luxury fragrances' },
      { key: 'hero_text', label: 'Description', type: 'textarea', value: 'Fine perfumes and attars, chosen with care. Find your signature scent and order in a message.' },
      { key: 'hero_btn', label: 'Button text', type: 'text', value: 'Explore the collection' },
      { key: 'hero_url', label: 'Button link', type: 'url', help: 'Leave empty to link to the shop.' },
      { key: 'hero_image', label: 'Photo', type: 'image', help: 'Leave empty to show the Quraishi bottle.' },
      { key: 'hero_products', label: 'Also show two featured perfumes in the banner', type: 'checkbox', value: true },
    ],
  },
  slide(2),
  slide(3),
  {
    title: 'Homepage: collections',
    fields: [
      { key: 'collections_head', label: 'Heading', type: 'text', value: 'Shop by collection' },
      { key: 'collection_1', label: 'Collection 1', type: 'category', value: 'mens-perfumes' },
      { key: 'collection_2', label: 'Collection 2', type: 'category', value: 'womens-perfumes' },
      { key: 'collection_3', label: 'Collection 3', type: 'category', value: 'unisex-perfumes' },
      { key: 'collection_4', label: 'Collection 4', type: 'category', value: 'attars' },
    ],
  },
  promo(1, { eyebrow: 'Attars', heading: 'The art of the attar', text: 'Traditional perfume oils, worn close to the skin.', btn: 'Discover attars' }),
  promo(2, { eyebrow: '', heading: '', text: '', btn: '' }),
  {
    title: 'Homepage: about',
    fields: [
      { key: 'about_heading', label: 'Heading', type: 'text', value: 'About Quraishi Perfumes', help: 'Leave empty to hide this section.' },
      { key: 'about_eyebrow', label: 'Small label', type: 'text', value: 'Our story' },
      { key: 'about_text', label: 'Text', type: 'textarea', value: 'Quraishi Perfumes brings together fine fragrances and traditional attars for people who value quality. Every perfume is selected personally, and every order is handled personally on WhatsApp.' },
      { key: 'about_btn', label: 'Button text', type: 'text', value: 'Read our story' },
      { key: 'about_image', label: 'Photo', type: 'image' },
    ],
  },
  {
    title: 'Homepage: short facts under the banner',
    help: 'True facts only. Empty points are hidden.',
    fields: [
      { key: 'why1_title', label: 'Point 1', type: 'text', value: 'Carefully selected' },
      { key: 'why1_text', label: 'Point 1 text', type: 'textarea', value: 'Every fragrance is chosen for quality and character.' },
      { key: 'why2_title', label: 'Point 2', type: 'text', value: 'Long lasting' },
      { key: 'why2_text', label: 'Point 2 text', type: 'textarea', value: 'Perfumes and attars that stay with you.' },
      { key: 'why3_title', label: 'Point 3', type: 'text', value: 'Personal service' },
      { key: 'why3_text', label: 'Point 3 text', type: 'textarea', value: 'Talk to us directly on WhatsApp before you order.' },
      { key: 'why4_title', label: 'Point 4', type: 'text', value: 'Simple ordering' },
      { key: 'why4_text', label: 'Point 4 text', type: 'textarea', value: 'No account and no online payment. Just message us.' },
    ],
  },
  {
    title: 'Homepage: find your scent',
    help: 'Three quick questions that suggest perfumes from your shop. It uses "For", "Fragrance type" and the price of each perfume, so fill those in.',
    fields: [
      { key: 'finder_heading', label: 'Heading', type: 'text', value: 'Find your scent', help: 'Leave empty to hide this section.' },
      { key: 'finder_text', label: 'Text', type: 'textarea', value: 'Three questions, and we will show you where to start.' },
    ],
  },
  {
    title: 'Homepage: customer reviews',
    help: 'Real customer reviews only. The section stays hidden until you add one.',
    fields: [
      { key: 'testi_heading', label: 'Heading', type: 'text', value: 'What our customers say' },
      ...[1, 2, 3].flatMap((n): Field[] => [
        { key: `testi${n}_quote`, label: `Review ${n}`, type: 'textarea' },
        { key: `testi${n}_name`, label: `Review ${n}: customer name`, type: 'text' },
      ]),
    ],
  },
  {
    title: 'Homepage: Instagram photos',
    help: 'Photos link to the Instagram address under Social media.',
    fields: [
      { key: 'insta_heading', label: 'Heading', type: 'text', value: 'Follow us on Instagram' },
      ...[1, 2, 3, 4, 5, 6].map((n): Field => ({ key: `insta_${n}`, label: `Photo ${n}`, type: 'image' })),
    ],
  },
  {
    title: 'WhatsApp section, newsletter and footer',
    fields: [
      { key: 'cta_heading', label: 'WhatsApp section heading', type: 'text', value: 'Need help choosing a fragrance?' },
      { key: 'cta_text', label: 'WhatsApp section text', type: 'textarea', value: 'Tell us what you like and we will suggest the right perfume for you.' },
      { key: 'news_heading', label: 'Newsletter heading', type: 'text', value: 'Be the first to know', help: 'Leave empty to hide the newsletter form.' },
      { key: 'news_text', label: 'Newsletter text', type: 'textarea', value: 'New arrivals and offers, sent occasionally.' },
      { key: 'footer_about', label: 'Footer description', type: 'textarea', value: 'Premium perfumes and attars. Order directly on WhatsApp.' },
    ],
  },
];

export const SETTING_FIELDS = SETTING_GROUPS.flatMap((g) => g.fields);

/** Text settings by key; missing ones fall back to the starter value above. */
export type Settings = Record<string, string>;

export function mergeSettings(saved: Record<string, unknown>): Settings {
  const out: Record<string, string> = {};
  for (const f of SETTING_FIELDS) {
    const v = f.key in saved ? saved[f.key] : f.value;
    out[f.key] = f.type === 'checkbox' ? (v === true || v === '1' ? '1' : '') : String(v ?? '');
  }
  return out as Settings;
}

/** A link the owner typed: a page on this site or a normal web address. Anything else is dropped. */
export function safeUrl(url: string): string {
  const u = url.trim();
  return /^(https?:\/\/|\/(?!\/))/i.test(u) ? u : '';
}
