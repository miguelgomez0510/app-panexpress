insert into public.roles (code, name, description, is_active) values
  ('ADMIN', 'ADMIN', 'Acceso total al sistema, usuarios, configuracion y auditoria.', true),
  ('GERENCIA', 'GERENCIA', 'Acceso ejecutivo de consulta a ventas, gastos, produccion, inventario, cartera y reportes.', true),
  ('CAJERO', 'CAJERO', 'Registro de ventas de mostrador y cierre de caja propio.', true),
  ('PRODUCCION', 'PRODUCCION', 'Registro de produccion, productos y merma.', true),
  ('BODEGA', 'BODEGA', 'Gestion de compras, inventario y ajustes con motivo.', true),
  ('REPARTIDOR', 'REPARTIDOR', 'Consulta de despachos asignados, entregas y recaudos basicos.', true),
  ('CONTABILIDAD', 'CONTABILIDAD', 'Registro de gastos, caja, cartera y reportes financieros.', true)
on conflict (code) do update
set name = excluded.name,
    description = excluded.description,
    is_active = excluded.is_active,
    updated_at = now();

insert into public.permissions (code, module, action, description, is_active) values
  ('dashboard.view', 'dashboard', 'view', 'Ver dashboard ejecutivo.', true),
  ('sales.view', 'sales', 'view', 'Ver ventas globales.', true),
  ('sales.view_own', 'sales', 'view_own', 'Ver solo ventas propias.', true),
  ('sales.create', 'sales', 'create', 'Registrar ventas de mostrador.', true),
  ('expenses.view', 'expenses', 'view', 'Ver gastos.', true),
  ('expenses.create', 'expenses', 'create', 'Registrar gastos.', true),
  ('inventory.view', 'inventory', 'view', 'Ver inventario.', true),
  ('inventory.manage', 'inventory', 'manage', 'Gestionar inventario.', true),
  ('inventory.adjust', 'inventory', 'adjust', 'Ajustar inventario con motivo.', true),
  ('production.view', 'production', 'view', 'Ver produccion.', true),
  ('production.create', 'production', 'create', 'Registrar produccion y merma.', true),
  ('dispatch.view', 'dispatches', 'view', 'Ver despachos.', true),
  ('dispatch.create', 'dispatches', 'create', 'Crear despachos.', true),
  ('dispatch.deliver', 'dispatches', 'deliver', 'Marcar entregas.', true),
  ('reports.view', 'reports', 'view', 'Ver reportes.', true),
  ('cash.view', 'cash', 'view', 'Ver caja.', true),
  ('cash.close', 'cash', 'close', 'Registrar cierres de caja.', true),
  ('collections.view', 'collections', 'view', 'Ver recaudos.', true),
  ('collections.create', 'collections', 'create', 'Registrar recaudos.', true),
  ('receivables.view', 'receivables', 'view', 'Ver cartera.', true),
  ('purchases.view', 'purchases', 'view', 'Ver compras.', true),
  ('purchases.create', 'purchases', 'create', 'Registrar compras.', true),
  ('users.view', 'settings', 'view', 'Ver usuarios y roles.', true),
  ('users.create', 'settings', 'create', 'Crear usuarios.', true),
  ('users.assign_role', 'settings', 'assign_role', 'Asignar y cambiar roles.', true),
  ('users.deactivate', 'settings', 'deactivate', 'Activar o desactivar usuarios.', true),
  ('settings.manage', 'settings', 'manage', 'Gestionar configuracion del sistema.', true),
  ('audit.view', 'settings', 'audit_view', 'Ver logs de auditoria.', true)
on conflict (code) do update
set module = excluded.module,
    action = excluded.action,
    description = excluded.description,
    is_active = excluded.is_active,
    updated_at = now();

with matrix as (
  select 'ADMIN'::text as role_code, unnest(array[
    'dashboard.view',
    'sales.view',
    'sales.view_own',
    'sales.create',
    'expenses.view',
    'expenses.create',
    'inventory.view',
    'inventory.manage',
    'inventory.adjust',
    'production.view',
    'production.create',
    'dispatch.view',
    'dispatch.create',
    'dispatch.deliver',
    'reports.view',
    'cash.view',
    'cash.close',
    'collections.view',
    'collections.create',
    'receivables.view',
    'purchases.view',
    'purchases.create',
    'users.view',
    'users.create',
    'users.assign_role',
    'users.deactivate',
    'settings.manage',
    'audit.view'
  ]) as permission_code
  union all
  select 'GERENCIA', unnest(array['dashboard.view','sales.view','expenses.view','inventory.view','production.view','dispatch.view','collections.view','receivables.view','reports.view','cash.view'])
  union all
  select 'CAJERO', unnest(array['sales.view_own','sales.create','cash.view','cash.close'])
  union all
  select 'PRODUCCION', unnest(array['production.view','production.create'])
  union all
  select 'BODEGA', unnest(array['inventory.view','inventory.manage','inventory.adjust','purchases.view','purchases.create'])
  union all
  select 'REPARTIDOR', unnest(array['dispatch.view','dispatch.deliver','collections.view','collections.create'])
  union all
  select 'CONTABILIDAD', unnest(array['expenses.view','expenses.create','cash.view','collections.view','receivables.view','reports.view'])
)
insert into public.role_permissions (role_id, permission_id)
select r.id, p.id
from matrix
join public.roles r on r.code = matrix.role_code
join public.permissions p on p.code = matrix.permission_code
on conflict (role_id, permission_id) do nothing;

insert into public.product_categories (name) values
  ('Pan tradicional'),
  ('Hojaldres'),
  ('Bebidas'),
  ('Paquetes tienda'),
  ('Barras'),
  ('Panaderia'),
  ('Rosquillas'),
  ('Tortas')
on conflict (name) do nothing;

insert into public.units (name, short_name) values
  ('Kilogramo', 'kg'),
  ('Unidad', 'und'),
  ('Litro', 'lt'),
  ('Paquete', 'paq')
on conflict (name) do nothing;

insert into public.products (
  category_id,
  sku,
  name,
  unit_name,
  base_price,
  store_price,
  estimated_cost,
  active,
  code,
  category,
  unit,
  public_price,
  is_active,
  notes
) values
  ((select id from public.product_categories where name = 'Barras'), 'BARRA_2500', 'Barra 2500', 'unidad', 3000, 2000, 0, true, 'BARRA_2500', 'Barras', 'unidad', 3000, true, null),
  ((select id from public.product_categories where name = 'Barras'), 'BARRA_3500', 'Barra 3500', 'unidad', 3000, 2000, 0, true, 'BARRA_3500', 'Barras', 'unidad', 3000, true, null),
  ((select id from public.product_categories where name = 'Barras'), 'BARRA_5000', 'Barra 5000', 'unidad', 3000, 2000, 0, true, 'BARRA_5000', 'Barras', 'unidad', 3000, true, null),
  ((select id from public.product_categories where name = 'Panaderia'), 'MANTEQUILLA', 'Mantequilla', 'unidad', 400, 300, 0, true, 'MANTEQUILLA', 'Panaderia', 'unidad', 400, true, null),
  ((select id from public.product_categories where name = 'Panaderia'), 'MOLLETE', 'Mollete', 'unidad', 400, 300, 0, true, 'MOLLETE', 'Panaderia', 'unidad', 400, true, null),
  ((select id from public.product_categories where name = 'Panaderia'), 'PAN_ACHIRA', 'Pan Achira', 'unidad', 400, 300, 0, true, 'PAN_ACHIRA', 'Panaderia', 'unidad', 400, true, null),
  ((select id from public.product_categories where name = 'Panaderia'), 'PAN_AGRIDULCE_Y_ROYAL', 'Pan Agridulce Y Royal', 'unidad', 400, 300, 0, true, 'PAN_AGRIDULCE_Y_ROYAL', 'Panaderia', 'unidad', 400, true, null),
  ((select id from public.product_categories where name = 'Panaderia'), 'PAN_BAZO', 'Pan Bazo', 'unidad', 400, 300, 0, true, 'PAN_BAZO', 'Panaderia', 'unidad', 400, true, null),
  ((select id from public.product_categories where name = 'Panaderia'), 'PAN_BOCADILLO', 'Pan Bocadillo', 'unidad', 400, 300, 0, true, 'PAN_BOCADILLO', 'Panaderia', 'unidad', 400, true, null),
  ((select id from public.product_categories where name = 'Panaderia'), 'PAN_COCO', 'Pan Coco', 'unidad', 400, 300, 0, true, 'PAN_COCO', 'Panaderia', 'unidad', 400, true, null),
  ((select id from public.product_categories where name = 'Panaderia'), 'PAN_CROAZAN', 'Pan Croazan', 'unidad', 400, 300, 0, true, 'PAN_CROAZAN', 'Panaderia', 'unidad', 400, true, 'Ortografia tomada del Excel. Revisar si el nombre comercial final debe ser ''Croissant'' o similar.'),
  ((select id from public.product_categories where name = 'Panaderia'), 'PAN_CUADRADO', 'Pan Cuadrado', 'unidad', 400, 300, 0, true, 'PAN_CUADRADO', 'Panaderia', 'unidad', 400, true, null),
  ((select id from public.product_categories where name = 'Panaderia'), 'PAN_FRUTA', 'Pan Fruta', 'unidad', 400, 300, 0, true, 'PAN_FRUTA', 'Panaderia', 'unidad', 400, true, null),
  ((select id from public.product_categories where name = 'Panaderia'), 'PAN_HUEVO', 'Pan Huevo', 'unidad', 400, 300, 0, true, 'PAN_HUEVO', 'Panaderia', 'unidad', 400, true, null),
  ((select id from public.product_categories where name = 'Panaderia'), 'PAN_QUESO', 'Pan Queso', 'unidad', 400, 300, 0, true, 'PAN_QUESO', 'Panaderia', 'unidad', 400, true, 'Nombre recuperado desde la hoja ''Pan queso''; la celda de receta venia como ''Queso''. Revisar denominacion final.'),
  ((select id from public.product_categories where name = 'Panaderia'), 'PAN_YEMA', 'Pan Yema', 'unidad', 400, 300, 0, true, 'PAN_YEMA', 'Panaderia', 'unidad', 400, true, null),
  ((select id from public.product_categories where name = 'Rosquillas'), 'ROSQUILLAS', 'Rosquillas', 'unidad', 400, 300, 0, true, 'ROSQUILLAS', 'Rosquillas', 'unidad', 400, true, null),
  ((select id from public.product_categories where name = 'Tortas'), 'TORTA_CASERA', 'Torta Casera', 'gramo', 400, 300, 0, true, 'TORTA_CASERA', 'Tortas', 'gramo', 400, true, 'Se clasifica como producto estandar por falta de regla especifica. Revisar precio final por gramo o por porcion.')
on conflict (sku) do update
set
  name = excluded.name,
  category_id = excluded.category_id,
  unit_name = excluded.unit_name,
  base_price = excluded.base_price,
  store_price = excluded.store_price,
  active = excluded.active,
  code = excluded.code,
  category = excluded.category,
  unit = excluded.unit,
  public_price = excluded.public_price,
  is_active = excluded.is_active,
  notes = excluded.notes;

insert into public.suppliers (name, phone, city) values
  ('Molinos Andinos', '3001112233', 'Cali'),
  ('Lacteos del Valle', '3002223344', 'Palmira'),
  ('Empaques JF', '3003334455', 'Cali')
on conflict (name) do nothing;

insert into public.payment_methods (code, name) values
  ('cash', 'Efectivo'),
  ('card', 'Tarjeta'),
  ('transfer', 'Transferencia'),
  ('nequi', 'Nequi'),
  ('credit', 'Credito')
on conflict (code) do nothing;

insert into public.cost_centers (code, name) values
  ('production', 'Produccion'),
  ('bakery', 'Panaderia'),
  ('distribution', 'Distribucion'),
  ('administration', 'Administracion'),
  ('marketing', 'Marketing')
on conflict (code) do nothing;

insert into public.expense_categories (code, name) values
  ('payroll', 'Nomina'),
  ('social_security', 'Seguridad social'),
  ('rent', 'Arriendo'),
  ('energy', 'Energia'),
  ('water', 'Agua'),
  ('gas', 'Gas'),
  ('transport', 'Transporte'),
  ('maintenance', 'Mantenimiento'),
  ('packaging', 'Empaques'),
  ('advertising', 'Publicidad'),
  ('fees', 'Honorarios'),
  ('taxes', 'Impuestos'),
  ('other', 'Otros')
on conflict (code) do nothing;
