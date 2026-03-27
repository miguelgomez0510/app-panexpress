import { PermissionCode } from "@/lib/rbac";
import { ModuleKey } from "@/lib/types";

export interface NavItem {
  href: string;
  label: string;
  module: ModuleKey;
  description: string;
  permissions: PermissionCode[];
}

export const navItems: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", module: "dashboard", description: "Vision ejecutiva del negocio", permissions: ["dashboard.view"] },
  { href: "/ventas", label: "Ventas mostrador", module: "sales", description: "Registro VP y control diario", permissions: ["sales.view", "sales.view_own", "sales.create"] },
  { href: "/despachos", label: "Despachos tiendas", module: "dispatches", description: "VT, credito y entregas", permissions: ["dispatch.view"] },
  { href: "/recaudos", label: "Recaudos", module: "collections", description: "Abonos y pagos recibidos", permissions: ["collections.view"] },
  { href: "/produccion", label: "Produccion", module: "production", description: "Produccion diaria y merma", permissions: ["production.view"] },
  { href: "/inventario", label: "Inventario", module: "inventory", description: "Insumos y alertas de stock", permissions: ["inventory.view"] },
  { href: "/compras", label: "Compras", module: "purchases", description: "Entradas de materia prima", permissions: ["purchases.view"] },
  { href: "/gastos", label: "Gastos", module: "expenses", description: "Egresos y centros de costo", permissions: ["expenses.view"] },
  { href: "/caja", label: "Caja", module: "cash", description: "Cierres y diferencias", permissions: ["cash.view"] },
  { href: "/cartera", label: "Cartera", module: "receivables", description: "Saldos de tiendas", permissions: ["receivables.view"] },
  { href: "/reportes", label: "Reportes", module: "reports", description: "Exportables y comparativos", permissions: ["reports.view"] },
  { href: "/configuracion", label: "Configuracion", module: "settings", description: "Usuarios, roles y auditoria", permissions: ["users.view"] },
];
