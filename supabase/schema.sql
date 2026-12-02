-- RasoiRoots MVP schema
-- Run this in Supabase SQL Editor. Review policies and legal requirements before production.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text,
  role text not null default 'customer' check (role in ('customer','chef','admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.chefs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete set null,
  name text not null,
  city text not null,
  area text not null,
  cuisine text not null,
  specialties text[] not null default '{}',
  about text not null default '',
  phone text not null,
  photo_url text not null default '',
  accepting_orders boolean not null default true,
  food_safety_status text not null default 'pending' check (food_safety_status in ('pending','reviewed','approved','rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.dishes (
  id uuid primary key default gen_random_uuid(),
  chef_id uuid not null references public.chefs(id) on delete cascade,
  name text not null,
  description text not null default '',
  price numeric(10,2) not null check (price > 0),
  photo_url text not null default '',
  cuisine text not null,
  is_available boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  chef_id uuid references public.chefs(id) on delete set null,
  delivery_method text not null check (delivery_method in ('delivery','pickup')),
  delivery_address text not null default '',
  requested_dish text not null,
  notes text not null default '',
  quantity integer not null default 1 check (quantity between 1 and 50),
  quoted_price numeric(10,2),
  status text not null default 'request_received' check (status in ('request_received','accepted','declined','preparing','ready_for_pickup','picked_up','delivered','cancelled')),
  payment_status text not null default 'not_started' check (payment_status in ('not_started','pending','paid','failed','refunded')),
  payment_provider text,
  provider_payment_id text,
  delivery_provider text,
  provider_delivery_id text,
  tracking_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  status text not null,
  message text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders(id) on delete cascade,
  customer_id uuid references auth.users(id) on delete set null,
  chef_id uuid not null references public.chefs(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comment text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists chefs_cuisine_city_idx on public.chefs(cuisine, city);
create index if not exists dishes_chef_idx on public.dishes(chef_id);
create index if not exists orders_chef_created_idx on public.orders(chef_id, created_at desc);
create index if not exists orders_customer_created_idx on public.orders(customer_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.chefs enable row level security;
alter table public.dishes enable row level security;
alter table public.orders enable row level security;
alter table public.order_events enable row level security;
alter table public.reviews enable row level security;

-- Public can see active chef profiles and available dishes.
create policy "Public reads accepting chefs" on public.chefs for select using (accepting_orders = true and food_safety_status = 'approved');
create policy "Public reads available dishes" on public.dishes for select using (is_available = true);

-- Authenticated customers can create orders. Do not allow anonymous public order writes in production.
create policy "Signed-in customers create own orders" on public.orders for insert to authenticated
with check (customer_id = auth.uid());

create policy "Customers read own orders" on public.orders for select to authenticated
using (customer_id = auth.uid());

-- Chef/admin writes should be performed through trusted server functions after role checks.
-- Do not add broad client-side update policies for orders, payments or payouts.
-- Admin enrollment should be implemented using a server-side function with service-role key,
-- or by a trusted admin-only workflow. Never expose service-role keys in VITE_ variables.

create policy "Users read own profile" on public.profiles for select to authenticated
using (id = auth.uid());

-- IMPORTANT:
-- Create the first admin profile only after the adult account owner has registered:
-- update public.profiles set role = 'admin' where id = '<AUTH_USER_UUID>';
-- Do not let users set their own role from the browser.
