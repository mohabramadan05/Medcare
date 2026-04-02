create extension if not exists "pgcrypto";

do $$
begin
  create type public.product_category as enum (
    'baby-monitors',
    'nursery-essentials',
    'safety-gear',
    'baby-food',
    'baby-needs',
    'baby-med',
    'elder-equipment'
  );
exception
  when duplicate_object then null;
end
$$;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  category public.product_category not null,
  category_label text not null,
  name text not null,
  description text not null,
  rating numeric(2, 1) not null default 0,
  reviews_count integer not null default 0,
  price numeric(10, 2) not null check (price >= 0),
  icon_key text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists products_category_idx on public.products (category);
create index if not exists products_active_idx on public.products (is_active);

drop trigger if exists set_products_updated_at on public.products;
create trigger set_products_updated_at
before update on public.products
for each row
execute function public.touch_updated_at();

create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  quantity integer not null default 1 check (quantity > 0),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, product_id)
);

create index if not exists cart_items_user_idx on public.cart_items (user_id);
create index if not exists cart_items_product_idx on public.cart_items (product_id);

drop trigger if exists set_cart_items_updated_at on public.cart_items;
create trigger set_cart_items_updated_at
before update on public.cart_items
for each row
execute function public.touch_updated_at();

alter table public.products enable row level security;
alter table public.cart_items enable row level security;

drop policy if exists "Products are viewable by everyone" on public.products;
create policy "Products are viewable by everyone"
on public.products
for select
to anon, authenticated
using (is_active = true);

drop policy if exists "Service role can manage products" on public.products;
create policy "Service role can manage products"
on public.products
for all
to service_role
using (true)
with check (true);

drop policy if exists "Users can view their cart items" on public.cart_items;
create policy "Users can view their cart items"
on public.cart_items
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users can insert their cart items" on public.cart_items;
create policy "Users can insert their cart items"
on public.cart_items
for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Users can update their cart items" on public.cart_items;
create policy "Users can update their cart items"
on public.cart_items
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users can delete their cart items" on public.cart_items;
create policy "Users can delete their cart items"
on public.cart_items
for delete
to authenticated
using (auth.uid() = user_id);

insert into public.products (
  slug,
  category,
  category_label,
  name,
  description,
  rating,
  reviews_count,
  price,
  icon_key
)
values
  (
    'smart-baby-monitor-pro',
    'baby-monitors',
    'BABY MONITORS',
    'Smart Baby Monitor Pro',
    'High-definition video monitor with temperature sensor and two-way audio.',
    4.8,
    124,
    149.99,
    'video'
  ),
  (
    'smart-humidifier',
    'nursery-essentials',
    'NURSERY ESSENTIALS',
    'Smart Humidifier',
    'Automatic humidity control with essential oil diffusion and night light.',
    4.6,
    89,
    79.99,
    'thermometer'
  ),
  (
    'baby-safety-kit',
    'safety-gear',
    'SAFETY GEAR',
    'Baby Safety Kit',
    'Complete home safety set including outlet covers, corner guards, and cabinet locks.',
    4.9,
    203,
    39.99,
    'lock'
  ),
  (
    'smart-baby-scale',
    'nursery-essentials',
    'NURSERY ESSENTIALS',
    'Smart Baby Scale',
    'Digital baby scale with growth tracking and mobile app integration.',
    4.7,
    67,
    59.99,
    'scale'
  ),
  (
    'breathable-baby-mattress',
    'nursery-essentials',
    'NURSERY ESSENTIALS',
    'Breathable Baby Mattress',
    'Premium breathable mattress with waterproof cover and hypoallergenic materials.',
    4.8,
    142,
    129.99,
    'bed'
  ),
  (
    'baby-bath-thermometer',
    'safety-gear',
    'SAFETY GEAR',
    'Baby Bath Thermometer',
    'Digital bath thermometer with temperature alert and floating design.',
    4.5,
    98,
    24.99,
    'bath'
  ),
  (
    'organic-baby-food-set',
    'baby-food',
    'BABY FOOD',
    'Organic Baby Food Set',
    'Nutrient-rich organic baby food with no added sugars or preservatives.',
    4.7,
    156,
    29.99,
    'apple'
  ),
  (
    'premium-diaper-set',
    'baby-needs',
    'BABY NEEDS',
    'Premium Diaper Set',
    'Hypoallergenic diapers with 12-hour protection and wetness indicator.',
    4.6,
    234,
    34.99,
    'baby'
  ),
  (
    'baby-first-aid-kit',
    'baby-med',
    'BABY MEDICINE',
    'Baby First Aid Kit',
    'Complete first aid essentials specially designed for babies and toddlers.',
    4.8,
    98,
    42.99,
    'first-aid'
  ),
  (
    'elder-care-monitor',
    'elder-equipment',
    'ELDER EQUIPMENT',
    'Elder Care Monitor',
    'Health monitoring system with fall detection and emergency alert features.',
    4.7,
    87,
    199.99,
    'heartbeat'
  ),
  (
    'baby-formula-milk',
    'baby-food',
    'BABY FOOD',
    'Baby Formula Milk',
    'Nutritionally complete infant formula with essential vitamins and minerals.',
    4.5,
    189,
    24.99,
    'bottle'
  ),
  (
    'mobility-walker',
    'elder-equipment',
    'ELDER EQUIPMENT',
    'Mobility Walker',
    'Lightweight foldable walker with adjustable height and comfortable handles.',
    4.6,
    112,
    89.99,
    'walker'
  )
on conflict (slug)
do update set
  category = excluded.category,
  category_label = excluded.category_label,
  name = excluded.name,
  description = excluded.description,
  rating = excluded.rating,
  reviews_count = excluded.reviews_count,
  price = excluded.price,
  icon_key = excluded.icon_key,
  is_active = true,
  updated_at = timezone('utc', now());
