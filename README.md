# Pan Express de la 13

App interna en Next.js 16 + Supabase + PostgreSQL para ventas, produccion, inventario, recaudos, caja y control administrativo.

## Stack

- Next.js 16
- React 19
- Tailwind CSS 4
- TypeScript
- Supabase Auth
- PostgreSQL

## RBAC implementado

El sistema ahora valida acceso en cuatro capas:

1. `Supabase Auth` autentica al usuario y mantiene la sesion.
2. `middleware.ts` refresca la sesion y redirige a `/login` si la ruta privada no tiene cookie de auth.
3. `src/lib/auth.ts` carga el contexto RBAC desde PostgreSQL cuando el esquema existe. Si el proyecto remoto aun no tiene tablas RBAC, usa `app_metadata` de Supabase Auth como respaldo operativo.
4. `src/app/api/*/route.ts` verifica autenticacion y permisos antes de responder. Si falta permiso responde `403 Forbidden`.

## Roles empresariales

- `ADMIN`: acceso total, usuarios, configuracion, auditoria y todos los modulos.
- `GERENCIA`: dashboard, ventas, gastos, produccion, inventario, cartera, caja, despachos, recaudos y reportes en modo consulta.
- `CAJERO`: registrar ventas, ver ventas propias, ver caja y registrar cierre.
- `PRODUCCION`: ver productos, registrar produccion y reportar merma.
- `BODEGA`: compras, inventario, stock y ajustes con motivo.
- `REPARTIDOR`: ver despachos, marcar entregas y registrar recaudos basicos.
- `CONTABILIDAD`: registrar gastos, ver caja, cartera, recaudos y reportes.

## Permisos

Los permisos viven en `public.permissions` y se asignan a roles mediante `public.role_permissions`.

Permisos base incluidos:

- `dashboard.view`
- `sales.view`
- `sales.view_own`
- `sales.create`
- `expenses.view`
- `expenses.create`
- `inventory.view`
- `inventory.manage`
- `inventory.adjust`
- `production.view`
- `production.create`
- `dispatch.view`
- `dispatch.create`
- `dispatch.deliver`
- `reports.view`
- `cash.view`
- `cash.close`
- `collections.view`
- `collections.create`
- `receivables.view`
- `purchases.view`
- `purchases.create`
- `users.view`
- `users.create`
- `users.assign_role`
- `users.deactivate`
- `settings.manage`
- `audit.view`

La matriz de permisos de cada rol tambien esta definida en [src/lib/rbac.ts](/C:/Users/HEWLETT%20PACKARD/proyectos/app-panexpress/src/lib/rbac.ts).

## Esquema de base de datos

Migraciones relevantes:

- [supabase/migrations/20260314170000_init.sql](/C:/Users/HEWLETT%20PACKARD/proyectos/app-panexpress/supabase/migrations/20260314170000_init.sql)
- [supabase/migrations/20260314183000_rbac_hardening.sql](/C:/Users/HEWLETT%20PACKARD/proyectos/app-panexpress/supabase/migrations/20260314183000_rbac_hardening.sql)

Tablas RBAC:

- `public.users`
- `public.roles`
- `public.user_roles`
- `public.permissions`
- `public.role_permissions`
- `public.audit_logs`

Objetos auxiliares:

- `public.get_user_authorization_context(uuid)`
- `public.has_permission(text, uuid)`
- `public.rbac_users_overview`

## Rutas protegidas

Frontend protegido:

- `/dashboard`
- `/ventas`
- `/despachos`
- `/recaudos`
- `/produccion`
- `/inventario`
- `/compras`
- `/gastos`
- `/caja`
- `/cartera`
- `/reportes`
- `/configuracion`

APIs protegidas:

- `/api/dashboard`
- `/api/sales`
- `/api/expenses`
- `/api/inventory`
- `/api/production`
- `/api/dispatch`
- `/api/reports`
- `/api/cash`
- `/api/collections`

## Pantalla ADMIN

La pantalla [src/app/(dashboard)/configuracion/page.tsx](/C:/Users/HEWLETT%20PACKARD/proyectos/app-panexpress/src/app/(dashboard)/configuracion/page.tsx) ahora permite:

- crear usuarios
- asignar rol al crear
- cambiar rol
- activar o desactivar usuarios
- revisar auditoria reciente

Las acciones usan server actions en [src/app/(dashboard)/configuracion/actions.ts](/C:/Users/HEWLETT%20PACKARD/proyectos/app-panexpress/src/app/(dashboard)/configuracion/actions.ts).

## Auditoria

Se registran eventos criticos en `public.audit_logs`, incluyendo:

- login
- logout
- registro de ventas
- registro de gastos
- ajustes de inventario
- cierres de caja
- cambios de rol
- activacion o desactivacion de usuarios

## Configuracion

Variables requeridas:

- Publicas para frontend y middleware:
  `NEXT_PUBLIC_SUPABASE_URL`
  `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Privada solo servidor:
  `SUPABASE_SERVICE_ROLE_KEY`

Regla operativa en Next.js App Router:

- En codigo cliente no se usa acceso dinamico a `process.env`.
- Las variables publicas de Supabase se leen con referencias estaticas:
  `process.env.NEXT_PUBLIC_SUPABASE_URL`
  `process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY`
- El secreto `SUPABASE_SERVICE_ROLE_KEY` solo se consume desde utilidades de servidor.
- Si falta una variable publica, el frontend muestra un mensaje controlado en desarrollo en lugar de lanzar un crash destructivo.
- Si cambias `.env.local`, reinicia `next dev` para que Next.js recomponga las variables embebidas del cliente.

Archivo base: [.env.example](/C:/Users/HEWLETT%20PACKARD/proyectos/app-panexpress/.env.example)

## Usuarios base

Usuarios iniciales del ambiente de auditoria:

- `admin@panexpress.com` -> `ADMIN`
- `gerencia@panexpress.com` -> `GERENCIA`
- `cajero@panexpress.com` -> `CAJERO`
- `produccion@panexpress.com` -> `PRODUCCION`
- `bodega@panexpress.com` -> `BODEGA`
- `repartidor@panexpress.com` -> `REPARTIDOR`
- `contabilidad@panexpress.com` -> `CONTABILIDAD`

Contrasena temporal para todos:

- `Panexpress2026!`

Provisionamiento:

- `npm run auth:bootstrap`

El script [scripts/bootstrap-auth-users.mjs](/C:/Users/HEWLETT%20PACKARD/proyectos/app-panexpress/scripts/bootstrap-auth-users.mjs) es idempotente:

- crea usuarios faltantes en Supabase Auth
- actualiza usuarios existentes sin duplicarlos
- restablece la contrasena temporal
- sincroniza rol, permisos e indicador `is_active` en `app_metadata`
- si las tablas `public.roles`, `public.users` y `public.user_roles` existen, tambien las enlaza
- si el proyecto remoto aun no tiene esquema RBAC, deja el login funcional usando metadata de Auth

## Instalacion

```bash
npm install
```

## Ejecucion local

```bash
npm run dev
```

## Aplicar esquema Supabase

Con Supabase CLI:

```bash
supabase db reset
```

O ejecuta en orden:

1. `supabase/migrations/20260314170000_init.sql`
2. `supabase/migrations/20260314183000_rbac_hardening.sql`
3. `supabase/seed.sql`

## Como asignar permisos

1. Inserta o actualiza el permiso en `public.permissions`.
2. Vincula el permiso con uno o varios roles en `public.role_permissions`.
3. Si el permiso debe aparecer en navegacion, agregalo en [src/lib/navigation.ts](/C:/Users/HEWLETT%20PACKARD/proyectos/app-panexpress/src/lib/navigation.ts).
4. Si protege una pantalla, usa `requirePermissions([...])` en la `page.tsx`.
5. Si protege una accion de UI, usa `useCan(...)` o `useCanAny(...)`.
6. Si protege una API, usa `requireApiPermissions([...])`.

## Como crear un nuevo rol

1. Inserta el rol en `public.roles`.
2. Asigna permisos al rol en `public.role_permissions`.
3. Si quieres dejarlo versionado, agrega el rol y su matriz en [src/lib/rbac.ts](/C:/Users/HEWLETT%20PACKARD/proyectos/app-panexpress/src/lib/rbac.ts) y en `supabase/seed.sql`.
4. Asigna el rol al usuario en `public.user_roles`.

## Como proteger nuevos endpoints

1. Crea el `route.ts` en `src/app/api/...`.
2. Llama `requireApiPermissions(["permiso.requerido"])` al inicio.
3. Si la accion es critica, registra `createAuditLog(...)`.
4. Devuelve `403` si falta permiso y `401` si no hay sesion.

## Restriccion critica del Dashboard

El dashboard principal esta restringido de forma explicita a `ADMIN` y `GERENCIA`.

Reglas aplicadas:

- solo `ADMIN` y `GERENCIA` ven `Dashboard` en el menu lateral
- solo `ADMIN` y `GERENCIA` pueden entrar a `/dashboard`
- cualquier otro rol es redirigido a [src/app/unauthorized/page.tsx](/C:/Users/HEWLETT%20PACKARD/proyectos/app-panexpress/src/app/unauthorized/page.tsx)
- el boton principal de esa vista lleva al primer modulo permitido por el rol
- el endpoint [src/app/api/dashboard/route.ts](/C:/Users/HEWLETT%20PACKARD/proyectos/app-panexpress/src/app/api/dashboard/route.ts) responde `403` para roles distintos de `ADMIN` y `GERENCIA`
- no se renderizan widgets, KPIs ni resumenes del dashboard para roles no autorizados

Comportamiento esperado:

- `ADMIN`: ve dashboard y entra a `/dashboard`
- `GERENCIA`: ve dashboard y entra a `/dashboard`
- `CAJERO`: no ve dashboard y no entra a `/dashboard`
- `PRODUCCION`: no ve dashboard y no entra a `/dashboard`
- `BODEGA`: no ve dashboard y no entra a `/dashboard`
- `REPARTIDOR`: no ve dashboard y no entra a `/dashboard`
- `CONTABILIDAD`: no ve dashboard y no entra a `/dashboard`

## Archivos clave

- [src/lib/auth.ts](/C:/Users/HEWLETT%20PACKARD/proyectos/app-panexpress/src/lib/auth.ts)
- [src/lib/rbac.ts](/C:/Users/HEWLETT%20PACKARD/proyectos/app-panexpress/src/lib/rbac.ts)
- [src/lib/api-auth.ts](/C:/Users/HEWLETT%20PACKARD/proyectos/app-panexpress/src/lib/api-auth.ts)
- [src/lib/navigation.ts](/C:/Users/HEWLETT%20PACKARD/proyectos/app-panexpress/src/lib/navigation.ts)
- [src/components/auth/auth-provider.tsx](/C:/Users/HEWLETT%20PACKARD/proyectos/app-panexpress/src/components/auth/auth-provider.tsx)
- [middleware.ts](/C:/Users/HEWLETT%20PACKARD/proyectos/app-panexpress/middleware.ts)

## Validacion realizada

- `npm run lint`
- `npm run build`

## Actualizacion UX/UI

Se simplifico la experiencia visual sin tocar la logica de negocio:

- menu lateral reducido a icono + nombre de modulo
- dashboard convertido en panel analitico con KPI, barras, dona, linea e indicadores visuales
- componentes reutilizables nuevos para `chart card`, `stat indicator` y graficos SVG
- tablas con encabezados mas limpios, resumen visual y menor densidad
- mejor respuesta en mobile con menu colapsable y bloques verticales

## Catalogo inicial de productos

La carga inicial del catalogo usa los Excel ubicados en `public/recetas` como fuente de migracion, no como dependencia de runtime. El script tambien soporta la variante `public/Recetas` para compatibilidad del entorno local.

Archivos usados para construir el catalogo:

- `RECETAS PAN 2025.xlsx`
- `RECETAS PAN.xlsx`
- `Torta Casera por gramos.xlsx`

Script de generacion:

```bash
npm run products:generate
```

Salida versionada:

- [scripts/generate-product-catalog.mjs](/C:/Users/HEWLETT%20PACKARD/proyectos/app-panexpress/scripts/generate-product-catalog.mjs)
- [src/lib/product-catalog.generated.ts](/C:/Users/HEWLETT%20PACKARD/proyectos/app-panexpress/src/lib/product-catalog.generated.ts)

Reglas de precio aplicadas automaticamente:

- producto estandar: `public_price = 400` y `store_price = 300`
- productos tipo barra: `public_price = 3000` y `store_price = 2000`

Productos clasificados como barras:

- `Barra 2500`
- `Barra 3500`
- `Barra 5000`

Productos pendientes de revision manual:

- `Pan Croazan`
- `Pan Queso`
- `Torta Casera`

Notas de la carga:

- `Pan Croazan` conserva la ortografia del Excel y requiere confirmacion comercial.
- `Pan Queso` se reconstruyo desde la hoja `Pan queso` porque la celda de receta venia como `Queso`.
- `Torta Casera` quedo como producto estandar y requiere validar si el precio definitivo debe manejarse por gramo o por porcion.

Persistencia y uso en la app:

- `ventas` toma `public_price` por defecto para mostrador
- `despachos` toma `store_price` por defecto para tiendas
- `configuracion` permite revisar y editar manualmente los precios por canal
- `supabase/seed.sql` deja el catalogo inicial listo para cargar en PostgreSQL
