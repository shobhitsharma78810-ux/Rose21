-- Rose21 schema. Run once in Supabase: SQL Editor > New query > paste > Run.

create type user_role     as enum ('customer','vendor','admin','rider');
create type vendor_status as enum ('pending','approved','rejected');
create type delivery_mode as enum ('self','platform','both');
create type order_status  as enum ('placed','accepted','preparing','ready','out_for_delivery','delivered','rejected','cancelled');
create type payment_mode  as enum ('cod','online');

-- PROFILES -------------------------------------------------------------
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text,
  phone text,
  role user_role not null default 'customer',
  created_at timestamptz not null default now()
);

create or replace function is_admin() returns boolean
language sql security definer set search_path = public stable as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, full_name) values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

alter table profiles enable row level security;
create policy "own profile read"   on profiles for select using (id = auth.uid() or is_admin());
-- users may edit their own profile but never their role
create policy "own profile update" on profiles for update using (id = auth.uid())
  with check (id = auth.uid() and role = (select role from profiles where id = auth.uid()));

-- VENDORS --------------------------------------------------------------
create table vendors (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references profiles(id) on delete cascade,
  shop_name text not null,
  owner_name text not null,
  phone text not null,
  address text not null,
  city text not null,
  lat double precision,
  lng double precision,
  photo_url text,
  delivery_mode delivery_mode not null default 'self',
  delivery_fee numeric(8,2) not null default 0,
  status vendor_status not null default 'pending',
  is_open boolean not null default true,
  commission_pct numeric(5,2) not null default 10,
  created_at timestamptz not null default now()
);

-- vendors cannot approve themselves or change their commission
create or replace function guard_vendor_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then
    new.status := old.status;
    new.commission_pct := old.commission_pct;
    new.owner_id := old.owner_id;
  end if;
  return new;
end $$;
create trigger vendors_guard before update on vendors
  for each row execute function guard_vendor_update();

alter table vendors enable row level security;
create policy "vendors read"   on vendors for select using (status = 'approved' or owner_id = auth.uid() or is_admin());
create policy "vendors insert" on vendors for insert with check (owner_id = auth.uid() and status = 'pending');
create policy "vendors update" on vendors for update using (owner_id = auth.uid() or is_admin());

-- PRODUCTS -------------------------------------------------------------
create table products (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references vendors(id) on delete cascade,
  name text not null,
  description text,
  price numeric(10,2) not null check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  category text not null default 'bouquet' check (category in ('bouquet','single_rose','petals','garland','other')),
  photo_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table products enable row level security;
create policy "products read" on products for select using (
  exists (select 1 from vendors v where v.id = vendor_id
          and (v.status = 'approved' or v.owner_id = auth.uid() or is_admin())));
create policy "products write" on products for all
  using      (exists (select 1 from vendors v where v.id = vendor_id and v.owner_id = auth.uid()))
  with check (exists (select 1 from vendors v where v.id = vendor_id and v.owner_id = auth.uid()));

-- ORDERS / RIDERS / DELIVERIES (used from Phase 2 onward) ---------------
create table orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references profiles(id),
  vendor_id uuid not null references vendors(id),
  status order_status not null default 'placed',
  delivery_type text not null default 'self' check (delivery_type in ('self','platform')),
  delivery_address text not null,
  delivery_fee numeric(8,2) not null default 0,
  subtotal numeric(10,2) not null default 0,
  total numeric(10,2) not null default 0,
  commission_amount numeric(10,2) not null default 0,
  payment payment_mode not null default 'cod',
  created_at timestamptz not null default now()
);
create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid not null references products(id),
  name text not null,
  price numeric(10,2) not null,
  qty integer not null check (qty > 0)
);
create table riders (
  id uuid primary key references profiles(id) on delete cascade,
  phone text,
  is_online boolean not null default false,
  lat double precision,
  lng double precision
);
create table deliveries (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references orders(id) on delete cascade,
  rider_id uuid references riders(id),
  status text not null default 'assigned' check (status in ('assigned','picked_up','delivered')),
  picked_up_at timestamptz,
  delivered_at timestamptz
);

alter table orders      enable row level security;
alter table order_items enable row level security;
alter table riders      enable row level security;
alter table deliveries  enable row level security;

create policy "orders read" on orders for select using (
  customer_id = auth.uid() or is_admin()
  or exists (select 1 from vendors v where v.id = vendor_id and v.owner_id = auth.uid())
  or exists (select 1 from deliveries d where d.order_id = id and d.rider_id = auth.uid()));
create policy "orders insert" on orders for insert with check (customer_id = auth.uid());
create policy "orders vendor update" on orders for update using (
  is_admin() or exists (select 1 from vendors v where v.id = vendor_id and v.owner_id = auth.uid()));
create policy "order items read" on order_items for select using (
  exists (select 1 from orders o where o.id = order_id));
create policy "order items insert" on order_items for insert with check (
  exists (select 1 from orders o where o.id = order_id and o.customer_id = auth.uid()));
create policy "riders self"      on riders     for all using (id = auth.uid() or is_admin());
create policy "deliveries read"  on deliveries for select using (rider_id = auth.uid() or is_admin());
create policy "deliveries admin" on deliveries for all using (is_admin());
create policy "deliveries rider update" on deliveries for update using (rider_id = auth.uid());

-- STORAGE: public bucket for shop and product photos -----------------------
insert into storage.buckets (id, name, public) values ('shop-images', 'shop-images', true)
  on conflict do nothing;
create policy "images public read" on storage.objects for select using (bucket_id = 'shop-images');
create policy "images own upload"  on storage.objects for insert to authenticated
  with check (bucket_id = 'shop-images' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "images own delete"  on storage.objects for delete to authenticated
  using (bucket_id = 'shop-images' and (storage.foldername(name))[1] = auth.uid()::text);
