-- Quraishi Perfumes: complete Supabase setup.
-- Paste this whole file into Supabase > SQL Editor > New query, then Run.
-- It is safe to run again: it never overwrites the owner's content.

-- ---------------------------------------------------------------------------
-- 1. Who is the shop owner?
-- ---------------------------------------------------------------------------

-- Only people listed here can change the shop. Signing up is not enough.
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins a where a.user_id = (select auth.uid()));
$$;

-- ---------------------------------------------------------------------------
-- 2. Tables
-- ---------------------------------------------------------------------------

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 80),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text not null default '',
  image text not null default '',
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 140),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  brand text not null default '',
  summary text not null default '',
  description text not null default '',
  gender text not null default '',
  family text not null default '',
  concentration text not null default '',
  top_notes text not null default '',
  middle_notes text not null default '',
  base_notes text not null default '',
  images text[] not null default '{}',
  featured boolean not null default false,
  published boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Every perfume has at least one size row. Prices are whole rupees.
create table if not exists public.product_sizes (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  label text not null default '',
  price int not null check (price >= 0),
  sale_price int check (sale_price >= 0 and sale_price < price),
  stock int check (stock >= 0), -- empty = not counted, always available
  sort int not null default 0,
  unique (product_id, label)
);

create table if not exists public.product_categories (
  product_id uuid not null references public.products (id) on delete cascade,
  category_id uuid not null references public.categories (id) on delete cascade,
  primary key (product_id, category_id)
);
create index if not exists product_categories_category_idx on public.product_categories (category_id);

-- One row holding every shop setting. Everything in it is public.
create table if not exists public.settings (
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object')
);

create table if not exists public.pages (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (length(trim(title)) between 1 and 120),
  body text not null default '',
  sort int not null default 0
);

create table if not exists public.subscribers (
  email text primary key check (
    length(email) <= 254 and email = lower(email) and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  ),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 3. Security: visitors can read the published shop, only the owner can write
-- ---------------------------------------------------------------------------

alter table public.admins enable row level security; -- no rules on purpose: nobody can read or change it from the website
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_sizes enable row level security;
alter table public.product_categories enable row level security;
alter table public.settings enable row level security;
alter table public.pages enable row level security;
alter table public.subscribers enable row level security;

revoke all on public.admins, public.categories, public.products, public.product_sizes,
  public.product_categories, public.settings, public.pages, public.subscribers
  from anon, authenticated;

grant usage on schema public to anon, authenticated;
grant select on public.categories, public.products, public.product_sizes,
  public.product_categories, public.settings, public.pages to anon, authenticated;
grant insert, update, delete on public.categories, public.products, public.product_sizes,
  public.product_categories, public.settings, public.pages to authenticated;
grant insert on public.subscribers to anon, authenticated;
grant select, delete on public.subscribers to authenticated;

do $$
declare
  t text;
begin
  foreach t in array array['categories', 'products', 'product_sizes', 'product_categories', 'settings', 'pages', 'subscribers'] loop
    execute format('drop policy if exists "owner writes" on public.%I', t);
    execute format(
      'create policy "owner writes" on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))', t);
    execute format('drop policy if exists "public reads" on public.%I', t);
  end loop;
end $$;

create policy "public reads" on public.categories for select to anon, authenticated using (true);
create policy "public reads" on public.settings for select to anon, authenticated using (true);
create policy "public reads" on public.pages for select to anon, authenticated using (true);
create policy "public reads" on public.products for select to anon, authenticated using (published);
-- These two follow the product: hidden perfumes stay hidden.
create policy "public reads" on public.product_sizes for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id));
create policy "public reads" on public.product_categories for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id));

drop policy if exists "anyone can subscribe" on public.subscribers;
create policy "anyone can subscribe" on public.subscribers for insert to anon, authenticated with check (true);

-- ---------------------------------------------------------------------------
-- 4. Functions the website calls
-- ---------------------------------------------------------------------------

-- The whole shop in one request. The rules above apply, so visitors get
-- published perfumes only and the signed-in owner also gets hidden ones.
create or replace function public.shop_data()
returns json
language sql
stable
security invoker
set search_path = ''
as $$
  select json_build_object(
    'settings', coalesce((select s.data from public.settings s where s.id = 1), '{}'::jsonb),
    'categories', coalesce((
      select json_agg(json_build_object(
        'id', c.id, 'name', c.name, 'slug', c.slug, 'description', c.description, 'image', c.image, 'sort', c.sort
      ) order by c.sort, c.name) from public.categories c), '[]'::json),
    'pages', coalesce((
      select json_agg(json_build_object('slug', g.slug, 'title', g.title, 'body', g.body) order by g.sort, g.title)
      from public.pages g), '[]'::json),
    'products', coalesce((
      select json_agg(json_build_object(
        'id', p.id, 'name', p.name, 'slug', p.slug, 'brand', p.brand, 'summary', p.summary,
        'description', p.description, 'gender', p.gender, 'family', p.family, 'concentration', p.concentration,
        'top_notes', p.top_notes, 'middle_notes', p.middle_notes, 'base_notes', p.base_notes,
        'images', p.images, 'featured', p.featured, 'published', p.published, 'sort', p.sort,
        'created_at', p.created_at, 'updated_at', p.updated_at,
        'categories', coalesce((select json_agg(pc.category_id) from public.product_categories pc where pc.product_id = p.id), '[]'::json),
        'sizes', coalesce((
          select json_agg(json_build_object(
            'id', z.id, 'label', z.label, 'price', z.price, 'sale_price', z.sale_price, 'stock', z.stock
          ) order by z.sort, z.price) from public.product_sizes z where z.product_id = p.id), '[]'::json)
      ) order by p.sort, p.created_at desc) from public.products p), '[]'::json)
  );
$$;

-- Saves a perfume with its sizes and categories in one step, so a dropped
-- phone connection can never leave it half saved.
create or replace function public.save_product(p jsonb)
returns json
language plpgsql
security invoker
set search_path = ''
as $$
declare
  pid uuid := nullif(p ->> 'id', '')::uuid;
  base text := p ->> 'slug';
  s text := base;
  n int := 1;
begin
  if not public.is_admin() then
    raise exception 'Only the shop owner can do this.' using errcode = '42501';
  end if;
  if coalesce(jsonb_array_length(p -> 'sizes'), 0) = 0 then
    raise exception 'Add at least one size with a price.';
  end if;

  if pid is null then
    while exists (select 1 from public.products x where x.slug = s) loop
      n := n + 1;
      s := base || '-' || n;
    end loop;
    insert into public.products (name, slug) values (p ->> 'name', s) returning id into pid;
  end if;

  -- The web address (slug) never changes after the first save, so links shared on WhatsApp keep working.
  update public.products set
    name = p ->> 'name',
    brand = coalesce(p ->> 'brand', ''),
    summary = coalesce(p ->> 'summary', ''),
    description = coalesce(p ->> 'description', ''),
    gender = coalesce(p ->> 'gender', ''),
    family = coalesce(p ->> 'family', ''),
    concentration = coalesce(p ->> 'concentration', ''),
    top_notes = coalesce(p ->> 'top_notes', ''),
    middle_notes = coalesce(p ->> 'middle_notes', ''),
    base_notes = coalesce(p ->> 'base_notes', ''),
    images = array(select jsonb_array_elements_text(coalesce(p -> 'images', '[]'::jsonb))),
    featured = coalesce((p ->> 'featured')::boolean, false),
    published = coalesce((p ->> 'published')::boolean, true),
    updated_at = now()
  where id = pid
  returning slug into s;
  if not found then
    raise exception 'This perfume no longer exists.';
  end if;

  delete from public.product_sizes z
  where z.product_id = pid
    and z.id not in (
      select (e ->> 'id')::uuid from jsonb_array_elements(p -> 'sizes') e where coalesce(e ->> 'id', '') <> ''
    );
  -- Free the old labels first, so two sizes can swap names.
  update public.product_sizes z set label = z.id::text where z.product_id = pid;

  insert into public.product_sizes as z (id, product_id, label, price, sale_price, stock, sort)
  select coalesce(nullif(e ->> 'id', '')::uuid, gen_random_uuid()), pid, coalesce(e ->> 'label', ''),
    (e ->> 'price')::int, (e ->> 'sale_price')::int, (e ->> 'stock')::int, (o - 1)::int
  from jsonb_array_elements(p -> 'sizes') with ordinality as t (e, o)
  on conflict (id) do update set
    label = excluded.label, price = excluded.price, sale_price = excluded.sale_price,
    stock = excluded.stock, sort = excluded.sort
  where z.product_id = pid;

  delete from public.product_categories where product_id = pid;
  insert into public.product_categories (product_id, category_id)
  select distinct pid, c::uuid from jsonb_array_elements_text(coalesce(p -> 'categories', '[]'::jsonb)) c;

  return json_build_object('id', pid, 'slug', s);
end;
$$;

revoke all on function public.is_admin(), public.shop_data(), public.save_product(jsonb) from public;
grant execute on function public.is_admin(), public.shop_data() to anon, authenticated;
grant execute on function public.save_product(jsonb) to authenticated;

-- ---------------------------------------------------------------------------
-- 5. Photo storage
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('shop', 'shop', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "shop owner manages photos" on storage.objects;
create policy "shop owner manages photos" on storage.objects for all to authenticated
  using (bucket_id = 'shop' and (select public.is_admin()))
  with check (bucket_id = 'shop' and (select public.is_admin()));

-- ---------------------------------------------------------------------------
-- 6. Starter content (the owner edits all of this in the admin)
-- ---------------------------------------------------------------------------

insert into public.settings (id) values (1) on conflict do nothing;

-- Only on the first run, so a category the owner deleted does not come back.
insert into public.categories (name, slug, sort)
select v.name, v.slug, v.sort
from (values
  ('Men''s Perfumes', 'mens-perfumes', 1),
  ('Women''s Perfumes', 'womens-perfumes', 2),
  ('Unisex Perfumes', 'unisex-perfumes', 3),
  ('Attars', 'attars', 4)
) as v (name, slug, sort)
where not exists (select 1 from public.categories);

insert into public.pages (slug, title, sort, body) values
('about-us', 'About Us', 1, 'Quraishi Perfumes is a perfume house devoted to fine fragrances and traditional attars.

Every perfume in our collection is chosen personally for its quality, character and lasting power. We believe a fragrance is part of who you are, so we take the time to help each customer find the one that suits them.

## Personal service

We take every order ourselves on WhatsApp. Ask us anything about a fragrance before you buy, and we will guide you honestly.'),
('faq', 'FAQ', 2, '## How do I place an order?

Open any perfume and tap "Order via WhatsApp", or add several perfumes to your cart and tap "Order all via WhatsApp". WhatsApp opens with your order already written. Send the message and we will reply to confirm.

## Do I need an account?

No. You do not need to register or log in.

## How do I pay?

There is no online payment on this website. We share the payment options with you on WhatsApp when we confirm your order.

## Is my order confirmed when I tap the button?

Not yet. Your order is confirmed only after you send the WhatsApp message and we reply with availability and delivery details.

## Are your perfumes original?

Please ask us on WhatsApp about any perfume. We are happy to share details and photos before you order.

## Can you help me choose?

Yes. Tell us which scents you like and we will recommend something.'),
('shipping-information', 'Shipping Information', 3, 'We confirm delivery charges and the expected delivery time on WhatsApp before you pay, based on your location.

Once your order is dispatched we share the tracking details with you on WhatsApp where available.

Please make sure the address and phone number you send us are correct and complete.'),
('return-policy', 'Return Policy', 4, 'Perfumes are personal care products, so opened or used items cannot be returned.

If your order arrives damaged or you receive the wrong item, message us on WhatsApp as soon as possible with photos of the parcel and the product. We will arrange a replacement or refund.

For any other concern, please contact us on WhatsApp and we will do our best to help.'),
('privacy-policy', 'Privacy Policy', 5, 'This website is a product catalogue. You can browse without giving us any personal information.

## What we collect

When you order or contact us on WhatsApp, we receive your WhatsApp number and whatever you choose to send us, such as your name and delivery address. If you join our newsletter, we store your email address.

## How we use it

We use this information only to answer your questions, confirm and deliver your orders, and, if you subscribed, to send occasional updates. We do not sell your information.

## Your cart

The perfumes in your cart are remembered in your own browser. They are not sent to us until you order on WhatsApp. No payment details are collected on this website.

## Your choices

You can ask us to delete your details or to stop sending updates at any time by messaging us on WhatsApp or using the details on the Contact page.'),
('terms-and-conditions', 'Terms and Conditions', 6, 'This website is a product catalogue for Quraishi Perfumes. Orders are placed and confirmed through WhatsApp, not on the website.

## Orders

Sending an order message is a request to buy. An order is accepted only when we confirm it on WhatsApp. Availability can change at any time.

## Prices

Prices are shown in Indian Rupees and may change without notice. The price confirmed to you on WhatsApp is the price you pay.

## Product information

We try to describe and photograph every product accurately. Packaging and colour may differ slightly from the pictures.

## Contact

For any question about these terms, contact us using the details on the Contact page.')
on conflict (slug) do nothing;
