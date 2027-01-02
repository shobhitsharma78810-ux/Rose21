-- ROSE21 multi-vendor marketplace migration. Run once in Supabase SQL Editor.
-- Safe/idempotent: preserves existing vendors, products, orders and users.
alter type vendor_status add value if not exists 'suspended';
alter table vendors add column if not exists email text;
alter table vendors add column if not exists pincode text;
alter table vendors add column if not exists description text;
alter table vendors add column if not exists bank_account text;
alter table vendors add column if not exists bank_ifsc text;
alter table vendors add column if not exists bank_holder text;
alter table vendors add column if not exists document_url text;
alter table vendors add column if not exists rating numeric(2,1) default 0;
alter table vendors alter column commission_pct set default 15;

alter table products drop constraint if exists products_category_check;
alter table products add column if not exists mrp numeric(10,2);
alter table products add column if not exists images jsonb not null default '[]'::jsonb;
alter table products add column if not exists size text;
alter table products add column if not exists colour text;
alter table products add column if not exists same_day boolean not null default true;
alter table products add column if not exists approval_status text not null default 'pending'
  check (approval_status in ('pending','approved','rejected'));
-- Existing live products stay live after migration:
update products set approval_status='approved' where approval_status='pending' and is_active;
-- Sellers cannot self-approve products (admin can):
create or replace function guard_product_update() returns trigger language plpgsql security definer set search_path=public as $$
begin if not is_admin() then new.approval_status:=old.approval_status; new.vendor_id:=old.vendor_id; end if; return new; end $$;
drop trigger if exists products_guard on products;
create trigger products_guard before update on products for each row execute function guard_product_update();
drop policy if exists "products admin" on products;
create policy "products admin" on products for all using (is_admin()) with check (is_admin());

alter table orders add column if not exists customer_name text;
alter table orders add column if not exists customer_phone text;
alter table orders add column if not exists notes text;
alter table orders add column if not exists card_message text;
alter table orders add column if not exists delivery_slot text;
alter table orders add column if not exists seller_earning numeric(10,2) not null default 0;
alter table orders add column if not exists payout_status text not null default 'pending';
alter table orders add column if not exists prep_photo_url text;

create table if not exists payouts(
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references vendors(id) on delete cascade,
  amount numeric(10,2) not null, status text not null default 'pending',
  reference text, created_at timestamptz not null default now(), paid_at timestamptz);
create table if not exists complaints(
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references profiles(id), vendor_id uuid references vendors(id),
  order_id uuid references orders(id), message text not null,
  status text not null default 'open', created_at timestamptz not null default now());
create table if not exists reviews(
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references profiles(id), vendor_id uuid not null references vendors(id) on delete cascade,
  order_id uuid references orders(id), rating int not null check (rating between 1 and 5),
  comment text, created_at timestamptz not null default now());
alter table payouts enable row level security;
alter table complaints enable row level security;
alter table reviews enable row level security;
drop policy if exists "payouts read" on payouts;
create policy "payouts read" on payouts for select using (is_admin() or exists(select 1 from vendors v where v.id=vendor_id and v.owner_id=auth.uid()));
drop policy if exists "payouts admin" on payouts;
create policy "payouts admin" on payouts for all using (is_admin()) with check (is_admin());
drop policy if exists "complaints access" on complaints;
create policy "complaints access" on complaints for all using (is_admin() or customer_id=auth.uid()) with check (is_admin() or customer_id=auth.uid());
drop policy if exists "reviews read" on reviews;
create policy "reviews read" on reviews for select using (true);
drop policy if exists "reviews insert" on reviews;
create policy "reviews insert" on reviews for insert with check (customer_id=auth.uid());
-- Data API grants (RLS still controls rows):
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;
