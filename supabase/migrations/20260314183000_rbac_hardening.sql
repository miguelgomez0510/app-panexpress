create or replace function public.set_current_timestamp_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

alter table public.roles
  add column if not exists is_active boolean not null default true,
  add column if not exists updated_at timestamptz not null default now();

update public.roles
set code = upper(code)
where code in ('admin', 'management', 'cashier', 'production', 'warehouse', 'distribution', 'accounting');

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.users (id, full_name, email, is_active, created_at, updated_at)
select id, full_name, email, is_active, created_at, now()
from public.user_profiles
on conflict (id) do update
set full_name = excluded.full_name,
    email = excluded.email,
    is_active = excluded.is_active,
    updated_at = now();

create table if not exists public.permissions (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  module text not null,
  action text not null,
  description text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  role_id uuid not null references public.roles(id) on delete cascade,
  assigned_by uuid references public.users(id),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.role_permissions (
  id uuid primary key default gen_random_uuid(),
  role_id uuid not null references public.roles(id) on delete cascade,
  permission_id uuid not null references public.permissions(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (role_id, permission_id)
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  action text not null,
  module text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create unique index if not exists user_roles_single_active_idx
  on public.user_roles (user_id)
  where is_active;

create index if not exists audit_logs_user_id_idx on public.audit_logs (user_id);
create index if not exists audit_logs_module_idx on public.audit_logs (module);
create index if not exists audit_logs_created_at_idx on public.audit_logs (created_at desc);

drop trigger if exists set_roles_updated_at on public.roles;
create trigger set_roles_updated_at
before update on public.roles
for each row
execute function public.set_current_timestamp_updated_at();

drop trigger if exists set_users_updated_at on public.users;
create trigger set_users_updated_at
before update on public.users
for each row
execute function public.set_current_timestamp_updated_at();

drop trigger if exists set_permissions_updated_at on public.permissions;
create trigger set_permissions_updated_at
before update on public.permissions
for each row
execute function public.set_current_timestamp_updated_at();

drop trigger if exists set_user_roles_updated_at on public.user_roles;
create trigger set_user_roles_updated_at
before update on public.user_roles
for each row
execute function public.set_current_timestamp_updated_at();

drop trigger if exists set_role_permissions_updated_at on public.role_permissions;
create trigger set_role_permissions_updated_at
before update on public.role_permissions
for each row
execute function public.set_current_timestamp_updated_at();

create or replace function public.get_user_authorization_context(target_user_id uuid default auth.uid())
returns table (
  user_id uuid,
  full_name text,
  email text,
  is_active boolean,
  role_code text,
  role_name text,
  role_description text,
  permission_codes text[]
)
language sql
security definer
set search_path = public
as $$
  select
    u.id as user_id,
    u.full_name,
    u.email,
    u.is_active,
    r.code as role_code,
    r.name as role_name,
    r.description as role_description,
    coalesce(
      array_agg(distinct p.code) filter (where p.code is not null),
      '{}'::text[]
    ) as permission_codes
  from public.users u
  join public.user_roles ur
    on ur.user_id = u.id
   and ur.is_active = true
  join public.roles r
    on r.id = ur.role_id
   and r.is_active = true
  left join public.role_permissions rp
    on rp.role_id = r.id
  left join public.permissions p
    on p.id = rp.permission_id
   and p.is_active = true
  where u.id = target_user_id
  group by u.id, u.full_name, u.email, u.is_active, r.code, r.name, r.description;
$$;

create or replace function public.has_permission(required_permission text, target_user_id uuid default auth.uid())
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.get_user_authorization_context(target_user_id) ctx
    where required_permission = any(ctx.permission_codes)
  );
$$;

create or replace view public.rbac_users_overview as
select
  u.id,
  u.full_name,
  u.email,
  u.is_active,
  u.created_at,
  r.code as role_code,
  r.name as role_name
from public.users u
join public.user_roles ur
  on ur.user_id = u.id
 and ur.is_active = true
join public.roles r
  on r.id = ur.role_id
 and r.is_active = true;

alter table public.users enable row level security;
alter table public.roles enable row level security;
alter table public.permissions enable row level security;
alter table public.user_roles enable row level security;
alter table public.role_permissions enable row level security;
alter table public.audit_logs enable row level security;

drop policy if exists roles_read_authenticated on public.roles;
create policy roles_read_authenticated
on public.roles
for select
to authenticated
using (true);

drop policy if exists permissions_read_authenticated on public.permissions;
create policy permissions_read_authenticated
on public.permissions
for select
to authenticated
using (true);

drop policy if exists role_permissions_read_authenticated on public.role_permissions;
create policy role_permissions_read_authenticated
on public.role_permissions
for select
to authenticated
using (true);

drop policy if exists users_read_self_or_admin on public.users;
create policy users_read_self_or_admin
on public.users
for select
to authenticated
using (id = auth.uid() or public.has_permission('users.view'));

drop policy if exists user_roles_read_self_or_admin on public.user_roles;
create policy user_roles_read_self_or_admin
on public.user_roles
for select
to authenticated
using (user_id = auth.uid() or public.has_permission('users.view'));

drop policy if exists audit_logs_admin_only on public.audit_logs;
create policy audit_logs_admin_only
on public.audit_logs
for select
to authenticated
using (public.has_permission('audit.view'));

grant select on public.rbac_users_overview to authenticated;
grant execute on function public.get_user_authorization_context(uuid) to authenticated;
grant execute on function public.has_permission(text, uuid) to authenticated;
