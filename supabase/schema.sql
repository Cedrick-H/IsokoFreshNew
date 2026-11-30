-- =====================================================================
-- Isoko Fresh - database + security setup
-- Paste this WHOLE file into Supabase -> SQL Editor -> New query -> Run.
-- It is safe to run more than once, and safe on a project where an
-- earlier version of this script was already run (it upgrades it).
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------- Profiles: one per login, holds the role (customer / admin) ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Profiles for accounts created before this script ran.
insert into public.profiles (id, full_name)
select id, coalesce(raw_user_meta_data->>'full_name', '') from auth.users
on conflict (id) do nothing;

-- True only when the logged-in user has the admin role.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

alter table public.profiles enable row level security;
drop policy if exists "Read own profile" on public.profiles;
-- People read only their own profile. There is NO update policy, so nobody
-- can promote themselves to admin from the website.
create policy "Read own profile" on public.profiles for select using (id = auth.uid());

-- ---------- Categories ----------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  slug text not null unique,
  description text not null default '',
  image_url text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.categories add column if not exists description text not null default '';

alter table public.categories enable row level security;
drop policy if exists "Anyone can read categories" on public.categories;
drop policy if exists "Admins add categories" on public.categories;
drop policy if exists "Admins edit categories" on public.categories;
drop policy if exists "Admins delete categories" on public.categories;
create policy "Anyone can read categories" on public.categories for select using (true);
create policy "Admins add categories" on public.categories for insert to authenticated with check (public.is_admin());
create policy "Admins edit categories" on public.categories for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admins delete categories" on public.categories for delete to authenticated using (public.is_admin());

-- ---------- Products ----------
-- "active" is the availability switch: false hides the product from the shop.
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  slug text not null unique,
  description text not null default '',
  unit text not null default '',
  price numeric(12,2) not null check (price >= 0),
  compare_at_price numeric(12,2) check (compare_at_price is null or compare_at_price >= 0),
  stock integer not null default 0 check (stock >= 0),
  sold integer not null default 0 check (sold >= 0),
  featured boolean not null default false,
  active boolean not null default true,
  category_id uuid references public.categories(id) on delete set null,
  image_url text,
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;
drop policy if exists "Anyone can read active products" on public.products;
drop policy if exists "Admins add products" on public.products;
drop policy if exists "Admins edit products" on public.products;
drop policy if exists "Admins delete products" on public.products;
create policy "Anyone can read active products" on public.products for select using (active = true or public.is_admin());
create policy "Admins add products" on public.products for insert to authenticated with check (public.is_admin());
create policy "Admins edit products" on public.products for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admins delete products" on public.products for delete to authenticated using (public.is_admin());

-- ---------- Customers (name, email, phone of everyone who orders) ----------
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null unique,
  phone text not null,
  created_at timestamptz not null default now()
);
alter table public.customers enable row level security;
drop policy if exists "Admins read customers" on public.customers;
-- Customer records are written only by place_order() below and read only by admins.
create policy "Admins read customers" on public.customers for select to authenticated using (public.is_admin());

-- ---------- Orders ----------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number bigint generated by default as identity (start with 1001),
  reference text unique,
  user_id uuid references auth.users(id) on delete set null,
  customer_id uuid references public.customers(id) on delete set null,
  customer_name text not null,
  phone text not null,
  email text not null,
  address text not null,
  instructions text not null default '',
  payment_method text not null default 'cash_on_delivery',
  subtotal numeric(12,2) not null default 0,
  delivery_fee numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'delivering', 'delivered', 'cancelled')),
  created_at timestamptz not null default now()
);
alter table public.orders add column if not exists reference text unique;
alter table public.orders add column if not exists customer_id uuid references public.customers(id) on delete set null;
-- Give older orders (if any) a reference too.
update public.orders set reference = 'IF-' || lpad(order_number::text, 6, '0') where reference is null;

alter table public.orders enable row level security;
drop policy if exists "Read own orders or all as admin" on public.orders;
-- Customers can read ONLY their own orders; admins read all. There is no
-- insert / update / delete policy: orders are created by place_order() and
-- changed by admin_update_order_status() only.
create policy "Read own orders or all as admin" on public.orders for select
  using (user_id = auth.uid() or public.is_admin());

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  unit text not null default '',
  unit_price numeric(12,2) not null,
  quantity integer not null check (quantity > 0)
);
alter table public.order_items enable row level security;
drop policy if exists "Read items of visible orders" on public.order_items;
create policy "Read items of visible orders" on public.order_items for select
  using (exists (
    select 1 from public.orders o
    where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())
  ));

-- ---------- Place an order (the ONLY way an order is created) ----------
-- Prices and stock are read from the database here, so a visitor cannot
-- change a price by tampering with the website in their browser.
drop function if exists public.place_order(jsonb, jsonb);
create function public.place_order(p_customer jsonb, p_items jsonb)
returns table(out_order_id uuid, out_order_number bigint, out_reference text, out_total numeric)
language plpgsql security definer set search_path = public as $$
declare
  v_name text := btrim(coalesce(p_customer->>'full_name', ''));
  v_phone text := btrim(coalesce(p_customer->>'phone', ''));
  v_email text := lower(btrim(coalesce(p_customer->>'email', '')));
  v_address text := btrim(coalesce(p_customer->>'address', ''));
  v_notes text := btrim(coalesce(p_customer->>'instructions', ''));
  v_delivery numeric := 0;  -- delivery fee; change here AND in src/lib/config.js
  v_subtotal numeric := 0;
  v_customer_id uuid;
  v_order_id uuid;
  v_number bigint;
  v_reference text;
  v_item jsonb;
  v_qty int;
  v_product public.products%rowtype;
begin
  if char_length(v_name) < 2 then raise exception 'Please enter your full name.'; end if;
  if v_phone !~ '^\+?[0-9 ()-]{9,18}$' then raise exception 'Please enter a valid phone number.'; end if;
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$' then raise exception 'Please enter a valid email address.'; end if;
  if char_length(v_address) < 5 then raise exception 'Please enter your delivery address.'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Your cart is empty.';
  end if;

  insert into public.customers (full_name, email, phone)
  values (v_name, v_email, v_phone)
  on conflict (email) do update set full_name = excluded.full_name, phone = excluded.phone
  returning id into v_customer_id;

  insert into public.orders (user_id, customer_id, customer_name, phone, email, address, instructions, payment_method)
  values (auth.uid(), v_customer_id, v_name, v_phone, v_email, v_address, left(v_notes, 500), 'cash_on_delivery')
  returning id, order_number into v_order_id, v_number;

  -- Unique, human-friendly order reference, e.g. IF-001042
  v_reference := 'IF-' || lpad(v_number::text, 6, '0');
  update public.orders set reference = v_reference where id = v_order_id;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'quantity')::int;
    if v_qty is null or v_qty < 1 or v_qty > 100 then raise exception 'Invalid quantity.'; end if;

    select * into v_product from public.products
    where id = (v_item->>'product_id')::uuid and active = true
    for update;
    if not found then raise exception 'One of the products in your cart is no longer available.'; end if;
    if v_product.stock < v_qty then
      raise exception 'Only % of "%" left in stock.', v_product.stock, v_product.name;
    end if;

    update public.products set stock = stock - v_qty, sold = sold + v_qty where id = v_product.id;
    insert into public.order_items (order_id, product_id, product_name, unit, unit_price, quantity)
    values (v_order_id, v_product.id, v_product.name, v_product.unit, v_product.price, v_qty);
    v_subtotal := v_subtotal + v_product.price * v_qty;
  end loop;

  update public.orders
  set subtotal = v_subtotal, delivery_fee = v_delivery, total = v_subtotal + v_delivery
  where id = v_order_id;

  return query select v_order_id, v_number, v_reference, v_subtotal + v_delivery;
end;
$$;
revoke all on function public.place_order(jsonb, jsonb) from public;
grant execute on function public.place_order(jsonb, jsonb) to anon, authenticated;

-- ---------- Admin: change an order's status ----------
-- Cancelling an order returns its items to stock. Cancelled orders are final.
create or replace function public.admin_update_order_status(p_order_id uuid, p_status text)
returns void language plpgsql security definer set search_path = public as $$
declare v_old text;
begin
  if not public.is_admin() then raise exception 'You are not allowed to do this.'; end if;
  if p_status not in ('pending', 'confirmed', 'delivering', 'delivered', 'cancelled') then
    raise exception 'Unknown status.';
  end if;
  select status into v_old from public.orders where id = p_order_id for update;
  if not found then raise exception 'Order not found.'; end if;
  if v_old = 'cancelled' then raise exception 'Cancelled orders cannot be changed.'; end if;

  if p_status = 'cancelled' then
    update public.products p
    set stock = p.stock + oi.quantity, sold = greatest(p.sold - oi.quantity, 0)
    from public.order_items oi
    where oi.order_id = p_order_id and oi.product_id = p.id;
  end if;

  update public.orders set status = p_status where id = p_order_id;
end;
$$;
revoke all on function public.admin_update_order_status(uuid, text) from public;
grant execute on function public.admin_update_order_status(uuid, text) to authenticated;

-- ---------- Newsletter, contact messages, testimonials ----------
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (char_length(email) <= 254),
  created_at timestamptz not null default now()
);
alter table public.newsletter_subscribers enable row level security;
drop policy if exists "Anyone can subscribe" on public.newsletter_subscribers;
drop policy if exists "Admins read subscribers" on public.newsletter_subscribers;
create policy "Anyone can subscribe" on public.newsletter_subscribers for insert to anon, authenticated with check (true);
create policy "Admins read subscribers" on public.newsletter_subscribers for select to authenticated using (public.is_admin());

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) <= 254),
  phone text check (phone is null or char_length(phone) <= 30),
  message text not null check (char_length(message) between 1 and 2000),
  created_at timestamptz not null default now()
);
alter table public.contact_messages enable row level security;
drop policy if exists "Anyone can send a message" on public.contact_messages;
drop policy if exists "Admins read messages" on public.contact_messages;
drop policy if exists "Admins delete messages" on public.contact_messages;
create policy "Anyone can send a message" on public.contact_messages for insert to anon, authenticated with check (true);
create policy "Admins read messages" on public.contact_messages for select to authenticated using (public.is_admin());
create policy "Admins delete messages" on public.contact_messages for delete to authenticated using (public.is_admin());

-- Real customer reviews for the homepage. Add rows in Table Editor.
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  place text not null default '',
  text text not null,
  published boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.testimonials enable row level security;
drop policy if exists "Anyone can read published testimonials" on public.testimonials;
drop policy if exists "Admins manage testimonials" on public.testimonials;
create policy "Anyone can read published testimonials" on public.testimonials for select using (published = true or public.is_admin());
create policy "Admins manage testimonials" on public.testimonials for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------- Product image storage ----------
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "Anyone can view product images" on storage.objects;
drop policy if exists "Admins upload product images" on storage.objects;
drop policy if exists "Admins replace product images" on storage.objects;
drop policy if exists "Admins delete product images" on storage.objects;
create policy "Anyone can view product images" on storage.objects for select using (bucket_id = 'product-images');
create policy "Admins upload product images" on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());
create policy "Admins replace product images" on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and public.is_admin());
create policy "Admins delete product images" on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and public.is_admin());

-- ---------- Starter categories (skipped if they already exist) ----------
insert into public.categories (name, slug, description, sort_order) values
  ('Fruits', 'fruits', 'Fresh seasonal fruit', 1),
  ('Vegetables', 'vegetables', 'Fresh vegetables and mixed boxes', 2),
  ('Fresh Drinks', 'drinks', 'Pressed juices and plant-based drinks', 3),
  ('Bakery', 'bakery', 'Fresh bread and baked goods', 4),
  ('Plant-Based', 'plant-based', 'Tofu, soy milk and other plant-based foods', 5)
on conflict (slug) do nothing;

-- =====================================================================
-- AFTER you create your own account on the website, make yourself admin
-- by running this (replace the email with the one you signed up with):
--
--   update public.profiles set role = 'admin'
--   where id = (select id from auth.users where email = 'you@example.com');
-- =====================================================================
