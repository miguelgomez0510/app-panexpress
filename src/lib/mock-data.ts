import {
  CashClosing,
  Collection,
  CostCenter,
  Customer,
  Expense,
  ExpenseCategory,
  Ingredient,
  InventoryAdjustment,
  PaymentMethodCode,
  Product,
  ProductCategory,
  ProductionRecord,
  Purchase,
  RoleDefinition,
  Sale,
  SessionUser,
  StoreDispatch,
  Supplier,
  Unit,
  UserProfile,
} from "@/lib/types";
import { currentMonth, today } from "@/lib/format";
import { initialProductCatalog } from "@/lib/product-catalog.generated";

export const roles: RoleDefinition[] = [
  { code: "admin", name: "Administrador", description: "Acceso total a usuarios, maestros y operacion.", modules: ["dashboard", "sales", "dispatches", "collections", "production", "inventory", "purchases", "expenses", "cash", "receivables", "reports", "settings"] },
  { code: "management", name: "Gerencia", description: "Control ejecutivo y analitico del negocio.", modules: ["dashboard", "sales", "dispatches", "collections", "production", "inventory", "purchases", "expenses", "cash", "receivables", "reports"] },
  { code: "cashier", name: "Cajero / Mostrador", description: "Registro de ventas de mostrador y cierres propios.", modules: ["sales", "cash"] },
  { code: "production", name: "Produccion", description: "Produccion diaria, merma y consulta de productos.", modules: ["production"] },
  { code: "warehouse", name: "Bodega / Compras", description: "Compras, insumos, ajustes y alertas de stock.", modules: ["inventory", "purchases"] },
  { code: "distribution", name: "Repartidor / Distribucion", description: "Despachos, entregas y recaudos basicos.", modules: ["dispatches", "collections", "receivables"] },
  { code: "accounting", name: "Administracion / Contabilidad", description: "Gastos, caja, cartera y reportes financieros.", modules: ["dashboard", "expenses", "cash", "receivables", "reports", "collections"] },
];

export const users: UserProfile[] = [
  { id: "usr-1", name: "Adriana Perez", email: "admin@panexpress13.local", role: "admin", roleLabel: "Administrador", password: "Panexpress2026!" },
  { id: "usr-2", name: "Carlos Lopez", email: "gerencia@panexpress13.local", role: "management", roleLabel: "Gerencia", password: "Panexpress2026!" },
  { id: "usr-3", name: "Luisa Gomez", email: "caja@panexpress13.local", role: "cashier", roleLabel: "Cajero / Mostrador", password: "Panexpress2026!" },
  { id: "usr-4", name: "Jhon Arias", email: "produccion@panexpress13.local", role: "production", roleLabel: "Produccion", password: "Panexpress2026!" },
  { id: "usr-5", name: "Natalia Rueda", email: "bodega@panexpress13.local", role: "warehouse", roleLabel: "Bodega / Compras", password: "Panexpress2026!" },
  { id: "usr-6", name: "Mateo Silva", email: "ruta@panexpress13.local", role: "distribution", roleLabel: "Repartidor / Distribucion", password: "Panexpress2026!" },
  { id: "usr-7", name: "Paola Vargas", email: "contabilidad@panexpress13.local", role: "accounting", roleLabel: "Administracion / Contabilidad", password: "Panexpress2026!" },
];

export const productCategories: ProductCategory[] = [...new Set(initialProductCatalog.map((product) => product.category))].map(
  (category, index) => ({
    id: `pc-${index + 1}`,
    name: category,
  }),
);

export const products: Product[] = initialProductCatalog.map((product) => ({
  id: product.id,
  code: product.code,
  name: product.name,
  category: product.category,
  unit: product.unit,
  publicPrice: product.publicPrice,
  storePrice: product.storePrice,
  isActive: product.isActive,
  notes: product.notes ?? undefined,
}));

export const units: Unit[] = [
  { id: "u-1", name: "Kilogramo", shortName: "kg" },
  { id: "u-2", name: "Unidad", shortName: "und" },
  { id: "u-3", name: "Litro", shortName: "lt" },
  { id: "u-4", name: "Paquete", shortName: "paq" },
  { id: "u-5", name: "Gramo", shortName: "gr" },
];

export const suppliers: Supplier[] = [
  { id: "sup-1", name: "Molinos Andinos", phone: "3001112233", city: "Cali" },
  { id: "sup-2", name: "Lacteos del Valle", phone: "3002223344", city: "Palmira" },
  { id: "sup-3", name: "Empaques JF", phone: "3003334455", city: "Cali" },
];

export const ingredients: Ingredient[] = [
  { id: "ing-1", code: "HAR-001", name: "Harina panadera", unitId: "u-1", averageCost: 3200, currentStock: 180, minStock: 100, supplierId: "sup-1" },
  { id: "ing-2", code: "LEV-001", name: "Levadura", unitId: "u-1", averageCost: 11800, currentStock: 18, minStock: 10, supplierId: "sup-1" },
  { id: "ing-3", code: "QUE-001", name: "Queso costeno", unitId: "u-1", averageCost: 17600, currentStock: 11, minStock: 12, supplierId: "sup-2" },
  { id: "ing-4", code: "GAS-001", name: "Gas industrial", unitId: "u-3", averageCost: 3400, currentStock: 65, minStock: 30, supplierId: "sup-2" },
  { id: "ing-5", code: "EMP-001", name: "Bolsa kraft", unitId: "u-4", averageCost: 28000, currentStock: 6, minStock: 8, supplierId: "sup-3" },
];

export const customers: Customer[] = [
  { id: "cus-1", name: "Tienda La 15", channel: "store", city: "Cali", zone: "Centro", paymentTermDays: 3 },
  { id: "cus-2", name: "Minimarket San Bosco", channel: "store", city: "Cali", zone: "Occidente", paymentTermDays: 5 },
  { id: "cus-3", name: "Supertienda La Novena", channel: "store", city: "Yumbo", zone: "Norte", paymentTermDays: 7 },
  { id: "cus-4", name: "Cafeteria El Parque", channel: "store", city: "Cali", zone: "Sur", paymentTermDays: 2 },
];

export const paymentMethods: { code: PaymentMethodCode; label: string }[] = [
  { code: "cash", label: "Efectivo" },
  { code: "card", label: "Tarjeta" },
  { code: "transfer", label: "Transferencia" },
  { code: "nequi", label: "Nequi" },
  { code: "credit", label: "Credito" },
];

export const expenseCategories: ExpenseCategory[] = [
  { id: "ec-1", code: "payroll", name: "Nomina" },
  { id: "ec-2", code: "social_security", name: "Seguridad social" },
  { id: "ec-3", code: "rent", name: "Arriendo" },
  { id: "ec-4", code: "energy", name: "Energia" },
  { id: "ec-5", code: "water", name: "Agua" },
  { id: "ec-6", code: "gas", name: "Gas" },
  { id: "ec-7", code: "transport", name: "Transporte" },
  { id: "ec-8", code: "maintenance", name: "Mantenimiento" },
  { id: "ec-9", code: "packaging", name: "Empaques" },
  { id: "ec-10", code: "advertising", name: "Publicidad" },
  { id: "ec-11", code: "fees", name: "Honorarios" },
  { id: "ec-12", code: "taxes", name: "Impuestos" },
  { id: "ec-13", code: "other", name: "Otros" },
];

export const costCenters: CostCenter[] = [
  { id: "cc-1", code: "production", name: "Produccion" },
  { id: "cc-2", code: "bakery", name: "Panaderia" },
  { id: "cc-3", code: "distribution", name: "Distribucion" },
  { id: "cc-4", code: "administration", name: "Administracion" },
  { id: "cc-5", code: "marketing", name: "Marketing" },
];

export const sales: Sale[] = [
  { id: "sale-1", date: today(), sellerId: "usr-3", paymentMethod: "cash", notes: "Pico de desayuno", items: [{ id: "si-1", productId: "prd-pan-achira", quantity: 28, unitPrice: 400, total: 11200 }, { id: "si-2", productId: "prd-rosquillas", quantity: 16, unitPrice: 400, total: 6400 }], total: 17600 },
  { id: "sale-2", date: today(), sellerId: "usr-3", paymentMethod: "card", items: [{ id: "si-3", productId: "prd-barra-2500", quantity: 7, unitPrice: 3000, total: 21000 }, { id: "si-4", productId: "prd-pan-huevo", quantity: 18, unitPrice: 400, total: 7200 }], total: 28200 },
  { id: "sale-3", date: `${currentMonth()}-11`, sellerId: "usr-3", paymentMethod: "nequi", items: [{ id: "si-5", productId: "prd-pan-bocadillo", quantity: 12, unitPrice: 400, total: 4800 }], total: 4800 },
];

export const dispatches: StoreDispatch[] = [
  { id: "dis-1", date: today(), customerId: "cus-1", paymentTerm: "cash", status: "delivered", dueDate: today(), deliveredBy: "usr-6", notes: "Entrega mananera", items: [{ id: "di-1", productId: "prd-barra-3500", quantity: 8, unitPrice: 2000, total: 16000 }, { id: "di-2", productId: "prd-pan-achira", quantity: 12, unitPrice: 300, total: 3600 }], total: 19600 },
  { id: "dis-2", date: `${currentMonth()}-13`, customerId: "cus-2", paymentTerm: "credit", status: "partial", dueDate: `${currentMonth()}-18`, deliveredBy: "usr-6", items: [{ id: "di-3", productId: "prd-barra-5000", quantity: 10, unitPrice: 2000, total: 20000 }], total: 20000 },
  { id: "dis-3", date: `${currentMonth()}-10`, customerId: "cus-3", paymentTerm: "credit", status: "sent", dueDate: `${currentMonth()}-17`, deliveredBy: "usr-6", items: [{ id: "di-4", productId: "prd-pan-yema", quantity: 14, unitPrice: 300, total: 4200 }], total: 4200 },
];

export const collections: Collection[] = [
  { id: "col-1", date: today(), customerId: "cus-1", dispatchId: "dis-1", amount: 19600, paymentMethod: "transfer", notes: "Pago inmediato" },
  { id: "col-2", date: today(), customerId: "cus-2", dispatchId: "dis-2", amount: 9000, paymentMethod: "cash" },
];

export const productions: ProductionRecord[] = [
  { id: "pro-1", date: today(), shift: "Manana", responsible: "Jhon Arias", productId: "prd-pan-achira", quantity: 220, waste: 8, notes: "Lote principal" },
  { id: "pro-2", date: today(), shift: "Manana", responsible: "Jhon Arias", productId: "prd-barra-2500", quantity: 90, waste: 5 },
  { id: "pro-3", date: `${currentMonth()}-13`, shift: "Tarde", responsible: "Jhon Arias", productId: "prd-pan-huevo", quantity: 180, waste: 11 },
  { id: "pro-4", date: `${currentMonth()}-12`, shift: "Manana", responsible: "Jhon Arias", productId: "prd-pan-bocadillo", quantity: 110, waste: 7 },
];

export const purchases: Purchase[] = [
  { id: "pur-1", date: `${currentMonth()}-12`, supplierId: "sup-1", notes: "Compra semanal", items: [{ id: "pi-1", ingredientId: "ing-1", quantity: 120, unitCost: 3100, total: 372000 }, { id: "pi-2", ingredientId: "ing-2", quantity: 8, unitCost: 11500, total: 92000 }], total: 464000 },
  { id: "pur-2", date: today(), supplierId: "sup-3", items: [{ id: "pi-3", ingredientId: "ing-5", quantity: 6, unitCost: 27500, total: 165000 }], total: 165000 },
];

export const inventoryAdjustments: InventoryAdjustment[] = [
  { id: "adj-1", date: today(), ingredientId: "ing-3", quantityDelta: -2, reason: "Merma por cadena de frio", responsible: "Natalia Rueda" },
  { id: "adj-2", date: `${currentMonth()}-13`, ingredientId: "ing-1", quantityDelta: -4, reason: "Ajuste conteo fisico", responsible: "Natalia Rueda" },
];

export const expenses: Expense[] = [
  { id: "exp-1", date: `${currentMonth()}-01`, categoryId: "ec-3", description: "Arriendo local principal", costCenterId: "cc-4", amount: 2800000, paymentMethod: "transfer" },
  { id: "exp-2", date: today(), categoryId: "ec-7", description: "Combustible reparto", costCenterId: "cc-3", amount: 85000, paymentMethod: "cash" },
  { id: "exp-3", date: today(), categoryId: "ec-9", description: "Empaques kraft mostrador", costCenterId: "cc-2", amount: 120000, paymentMethod: "transfer" },
];

export const cashClosings: CashClosing[] = [
  { id: "cash-1", date: today(), openingCash: 120000, cashSales: 17600, collections: 9000, otherIncome: 0, expenses: 85000, payments: 0, theoreticalCash: 61600, realCash: 60000, difference: -1600, notes: "Diferencia pendiente de revision", createdBy: "usr-3" },
];

export function getUserByCredentials(email: string, password: string): SessionUser | null {
  const user = users.find((item) => item.email === email && item.password === password);
  if (!user) return null;
  const { id, name, role, roleLabel } = user;
  return { id, name, role, roleLabel, email };
}

export function getRoleDefinition(code: SessionUser["role"]) {
  return roles.find((role) => role.code === code) ?? roles[0];
}
