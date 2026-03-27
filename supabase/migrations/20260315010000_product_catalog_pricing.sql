alter table public.products
  add column if not exists code text,
  add column if not exists category text not null default 'Sin categoria',
  add column if not exists unit text not null default 'unidad',
  add column if not exists public_price numeric(12,2) not null default 0,
  add column if not exists is_active boolean not null default true,
  add column if not exists notes text;

update public.products p
set
  code = coalesce(p.code, p.sku),
  category = coalesce(
    nullif(p.category, 'Sin categoria'),
    pc.name,
    'Sin categoria'
  ),
  unit = coalesce(nullif(p.unit, 'unidad'), p.unit_name, 'unidad'),
  public_price = coalesce(p.public_price, p.base_price, 0),
  is_active = coalesce(p.is_active, p.active, true)
from public.product_categories pc
where p.category_id = pc.id;

create unique index if not exists products_code_unique_idx
  on public.products (code)
  where code is not null;
