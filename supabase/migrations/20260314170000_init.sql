create extension if not exists "pgcrypto";

create table if not exists public.roles (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  description text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role_id uuid not null references public.roles(id),
  full_name text not null,
  email text not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.product_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.product_categories(id),
  sku text not null unique,
  name text not null,
  unit_name text not null,
  base_price numeric(12,2) not null default 0,
  store_price numeric(12,2) not null default 0,
  estimated_cost numeric(12,2) not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.units (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  short_name text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  phone text,
  city text,
  created_at timestamptz not null default now()
);

create table if not exists public.ingredients (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  unit_id uuid not null references public.units(id),
  supplier_id uuid references public.suppliers(id),
  average_cost numeric(12,2) not null default 0,
  current_stock numeric(12,3) not null default 0,
  min_stock numeric(12,3) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  channel text not null default 'store',
  city text,
  zone text,
  payment_term_days integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.expense_categories (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.cost_centers (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.payment_methods (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid not null references public.suppliers(id),
  purchase_date date not null,
  notes text,
  total numeric(12,2) not null default 0,
  created_by uuid references public.user_profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.purchase_items (
  id uuid primary key default gen_random_uuid(),
  purchase_id uuid not null references public.purchases(id) on delete cascade,
  ingredient_id uuid not null references public.ingredients(id),
  quantity numeric(12,3) not null,
  unit_cost numeric(12,2) not null,
  total numeric(12,2) not null
);

create table if not exists public.inventory_movements (
  id uuid primary key default gen_random_uuid(),
  ingredient_id uuid not null references public.ingredients(id),
  movement_type text not null check (movement_type in ('purchase','adjustment','consumption','waste')),
  movement_date date not null,
  quantity_delta numeric(12,3) not null,
  unit_cost numeric(12,2),
  reference_type text,
  reference_id uuid,
  reason text,
  created_by uuid references public.user_profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.productions (
  id uuid primary key default gen_random_uuid(),
  production_date date not null,
  shift text not null,
  responsible_name text not null,
  product_id uuid not null references public.products(id),
  quantity numeric(12,2) not null,
  waste numeric(12,2) not null default 0,
  notes text,
  created_by uuid references public.user_profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),
  sale_date date not null,
  seller_id uuid references public.user_profiles(id),
  payment_method_id uuid not null references public.payment_methods(id),
  notes text,
  total numeric(12,2) not null default 0,
  channel text not null default 'vp' check (channel in ('vp', 'vt')),
  created_at timestamptz not null default now()
);

create table if not exists public.sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references public.sales(id) on delete cascade,
  product_id uuid not null references public.products(id),
  quantity numeric(12,2) not null,
  unit_price numeric(12,2) not null,
  total numeric(12,2) not null
);

create table if not exists public.store_dispatches (
  id uuid primary key default gen_random_uuid(),
  dispatch_date date not null,
  customer_id uuid not null references public.customers(id),
  payment_term text not null check (payment_term in ('cash','credit')),
  status text not null check (status in ('draft','sent','delivered','partial','paid')),
  due_date date not null,
  delivered_by uuid references public.user_profiles(id),
  notes text,
  total numeric(12,2) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.store_dispatch_items (
  id uuid primary key default gen_random_uuid(),
  dispatch_id uuid not null references public.store_dispatches(id) on delete cascade,
  product_id uuid not null references public.products(id),
  quantity numeric(12,2) not null,
  unit_price numeric(12,2) not null,
  total numeric(12,2) not null
);

create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  collection_date date not null,
  customer_id uuid not null references public.customers(id),
  dispatch_id uuid not null references public.store_dispatches(id),
  payment_method_id uuid not null references public.payment_methods(id),
  amount numeric(12,2) not null,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  expense_date date not null,
  category_id uuid not null references public.expense_categories(id),
  subcategory text,
  description text not null,
  cost_center_id uuid not null references public.cost_centers(id),
  payment_method_id uuid not null references public.payment_methods(id),
  amount numeric(12,2) not null,
  created_by uuid references public.user_profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.cash_closings (
  id uuid primary key default gen_random_uuid(),
  closing_date date not null unique,
  opening_cash numeric(12,2) not null default 0,
  cash_sales numeric(12,2) not null default 0,
  collections numeric(12,2) not null default 0,
  other_income numeric(12,2) not null default 0,
  expenses numeric(12,2) not null default 0,
  payments numeric(12,2) not null default 0,
  theoretical_cash numeric(12,2) not null default 0,
  real_cash numeric(12,2) not null default 0,
  difference numeric(12,2) not null default 0,
  notes text,
  created_by uuid references public.user_profiles(id),
  created_at timestamptz not null default now()
);

create or replace view public.receivables_summary as
select
  d.id as dispatch_id,
  d.dispatch_date,
  d.customer_id,
  c.name as customer_name,
  d.total as dispatch_total,
  coalesce(sum(col.amount), 0) as amount_collected,
  greatest(d.total - coalesce(sum(col.amount), 0), 0) as pending_amount,
  d.due_date,
  case
    when greatest(d.total - coalesce(sum(col.amount), 0), 0) = 0 then 'paid'
    when coalesce(sum(col.amount), 0) > 0 then 'partial'
    when d.due_date < current_date then 'overdue'
    else 'current'
  end as status
from public.store_dispatches d
join public.customers c on c.id = d.customer_id
left join public.collections col on col.dispatch_id = d.id
group by d.id, c.name;
