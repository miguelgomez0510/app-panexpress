import { ModuleKey } from "@/lib/types";

export type AppRoleCode =
  | "ADMIN"
  | "GERENCIA"
  | "CAJERO"
  | "PRODUCCION"
  | "BODEGA"
  | "REPARTIDOR"
  | "CONTABILIDAD";

export type PermissionCode =
  | "dashboard.view"
  | "sales.view"
  | "sales.view_own"
  | "sales.create"
  | "expenses.view"
  | "expenses.create"
  | "inventory.view"
  | "inventory.manage"
  | "inventory.adjust"
  | "production.view"
  | "production.create"
  | "dispatch.view"
  | "dispatch.create"
  | "dispatch.deliver"
  | "reports.view"
  | "cash.view"
  | "cash.close"
  | "collections.view"
  | "collections.create"
  | "receivables.view"
  | "purchases.view"
  | "purchases.create"
  | "users.view"
  | "users.create"
  | "users.assign_role"
  | "users.deactivate"
  | "settings.manage"
  | "audit.view";

export interface PermissionDefinition {
  code: PermissionCode;
  module: ModuleKey;
  action: string;
  description: string;
}

export interface AuthorizedUser {
  id: string;
  email: string;
  fullName: string;
  isActive: boolean;
}

export interface AuthorizationContext {
  user: AuthorizedUser;
  role: {
    code: AppRoleCode;
    name: string;
    description: string;
  };
  permissions: PermissionCode[];
}

export interface ManagedUser {
  id: string;
  email: string;
  fullName: string;
  isActive: boolean;
  roleCode: AppRoleCode;
  roleName: string;
  createdAt: string;
}

export const dashboardAllowedRoles: AppRoleCode[] = ["ADMIN", "GERENCIA"];

export const permissionDefinitions: PermissionDefinition[] = [
  { code: "dashboard.view", module: "dashboard", action: "view", description: "Ver el dashboard ejecutivo." },
  { code: "sales.view", module: "sales", action: "view", description: "Ver ventas globales." },
  { code: "sales.view_own", module: "sales", action: "view_own", description: "Ver solo las ventas propias." },
  { code: "sales.create", module: "sales", action: "create", description: "Registrar ventas de mostrador." },
  { code: "expenses.view", module: "expenses", action: "view", description: "Ver gastos." },
  { code: "expenses.create", module: "expenses", action: "create", description: "Registrar gastos." },
  { code: "inventory.view", module: "inventory", action: "view", description: "Ver inventario y stock." },
  { code: "inventory.manage", module: "inventory", action: "manage", description: "Gestionar inventario." },
  { code: "inventory.adjust", module: "inventory", action: "adjust", description: "Ajustar inventario con motivo." },
  { code: "production.view", module: "production", action: "view", description: "Ver produccion y productos." },
  { code: "production.create", module: "production", action: "create", description: "Registrar produccion y merma." },
  { code: "dispatch.view", module: "dispatches", action: "view", description: "Ver despachos." },
  { code: "dispatch.create", module: "dispatches", action: "create", description: "Crear despachos." },
  { code: "dispatch.deliver", module: "dispatches", action: "deliver", description: "Marcar entregas." },
  { code: "reports.view", module: "reports", action: "view", description: "Ver reportes." },
  { code: "cash.view", module: "cash", action: "view", description: "Ver caja y cierres." },
  { code: "cash.close", module: "cash", action: "close", description: "Registrar cierres de caja." },
  { code: "collections.view", module: "collections", action: "view", description: "Ver recaudos." },
  { code: "collections.create", module: "collections", action: "create", description: "Registrar recaudos." },
  { code: "receivables.view", module: "receivables", action: "view", description: "Ver cartera." },
  { code: "purchases.view", module: "purchases", action: "view", description: "Ver compras." },
  { code: "purchases.create", module: "purchases", action: "create", description: "Registrar compras." },
  { code: "users.view", module: "settings", action: "view", description: "Ver usuarios y roles." },
  { code: "users.create", module: "settings", action: "create", description: "Crear usuarios." },
  { code: "users.assign_role", module: "settings", action: "assign_role", description: "Asignar y cambiar roles." },
  { code: "users.deactivate", module: "settings", action: "deactivate", description: "Activar o desactivar usuarios." },
  { code: "settings.manage", module: "settings", action: "manage", description: "Gestionar configuracion del sistema." },
  { code: "audit.view", module: "settings", action: "audit_view", description: "Ver logs de auditoria." },
];

const allPermissionCodes = permissionDefinitions.map((permission) => permission.code);

export const rolePermissionMatrix: Record<AppRoleCode, PermissionCode[]> = {
  ADMIN: allPermissionCodes,
  GERENCIA: [
    "dashboard.view",
    "sales.view",
    "expenses.view",
    "inventory.view",
    "production.view",
    "dispatch.view",
    "collections.view",
    "receivables.view",
    "reports.view",
    "cash.view",
  ],
  CAJERO: ["sales.view_own", "sales.create", "cash.view", "cash.close"],
  PRODUCCION: ["production.view", "production.create"],
  BODEGA: ["inventory.view", "inventory.manage", "inventory.adjust", "purchases.view", "purchases.create"],
  REPARTIDOR: ["dispatch.view", "dispatch.deliver", "collections.view", "collections.create"],
  CONTABILIDAD: ["expenses.view", "expenses.create", "cash.view", "collections.view", "receivables.view", "reports.view"],
};

export const roleLabels: Record<AppRoleCode, { name: string; description: string }> = {
  ADMIN: { name: "ADMIN", description: "Acceso total, usuarios, configuracion y auditoria." },
  GERENCIA: { name: "GERENCIA", description: "Control ejecutivo con acceso de consulta al negocio." },
  CAJERO: { name: "CAJERO", description: "Ventas de mostrador y cierre de caja propio." },
  PRODUCCION: { name: "PRODUCCION", description: "Registro operativo de produccion y merma." },
  BODEGA: { name: "BODEGA", description: "Compras, inventario y ajustes controlados." },
  REPARTIDOR: { name: "REPARTIDOR", description: "Despachos asignados, entregas y recaudos basicos." },
  CONTABILIDAD: { name: "CONTABILIDAD", description: "Gastos, caja, cartera y reportes financieros." },
};

export const routePermissionMatrix: Record<string, PermissionCode[]> = {
  "/dashboard": ["dashboard.view"],
  "/ventas": ["sales.view", "sales.view_own", "sales.create"],
  "/despachos": ["dispatch.view"],
  "/recaudos": ["collections.view"],
  "/produccion": ["production.view"],
  "/inventario": ["inventory.view"],
  "/compras": ["purchases.view"],
  "/gastos": ["expenses.view"],
  "/caja": ["cash.view"],
  "/cartera": ["receivables.view"],
  "/reportes": ["reports.view"],
  "/configuracion": ["users.view"],
};

export const routePriority: Array<keyof typeof routePermissionMatrix> = [
  "/dashboard",
  "/ventas",
  "/despachos",
  "/recaudos",
  "/produccion",
  "/inventario",
  "/compras",
  "/gastos",
  "/caja",
  "/cartera",
  "/reportes",
  "/configuracion",
];

export function hasPermission(
  permissions: readonly PermissionCode[],
  requiredPermission: PermissionCode,
) {
  return permissions.includes(requiredPermission);
}

export function hasAnyPermission(
  permissions: readonly PermissionCode[],
  requiredPermissions: readonly PermissionCode[],
) {
  return requiredPermissions.some((permission) => permissions.includes(permission));
}

export function isRoleCode(value: string): value is AppRoleCode {
  return Object.hasOwn(rolePermissionMatrix, value);
}

export function canAccessDashboard(
  roleCode: AppRoleCode,
  permissions: readonly PermissionCode[],
) {
  return dashboardAllowedRoles.includes(roleCode) && hasPermission(permissions, "dashboard.view");
}

export function canAccessRoute(
  pathname: string,
  roleCode: AppRoleCode,
  permissions: readonly PermissionCode[],
) {
  if (pathname === "/dashboard") {
    return canAccessDashboard(roleCode, permissions);
  }

  const requiredPermissions = routePermissionMatrix[pathname];

  if (!requiredPermissions) {
    return false;
  }

  return hasAnyPermission(permissions, requiredPermissions);
}

export function getFirstAllowedRoute(
  roleCode: AppRoleCode,
  permissions: readonly PermissionCode[],
) {
  return (
    routePriority.find((route) => {
      return canAccessRoute(route, roleCode, permissions);
    }) ?? "/unauthorized"
  );
}
