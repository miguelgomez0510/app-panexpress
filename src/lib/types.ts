export type RoleCode =
  | "admin"
  | "management"
  | "cashier"
  | "production"
  | "warehouse"
  | "distribution"
  | "accounting";

export type ModuleKey =
  | "dashboard"
  | "sales"
  | "dispatches"
  | "collections"
  | "production"
  | "inventory"
  | "purchases"
  | "expenses"
  | "cash"
  | "receivables"
  | "reports"
  | "settings";

export type PaymentMethodCode = "cash" | "card" | "transfer" | "nequi" | "credit";
export type DispatchPaymentTerm = "cash" | "credit";
export type DispatchStatus = "draft" | "sent" | "delivered" | "partial" | "paid";
export type ExpenseCategoryCode =
  | "payroll"
  | "social_security"
  | "rent"
  | "energy"
  | "water"
  | "gas"
  | "transport"
  | "maintenance"
  | "packaging"
  | "advertising"
  | "fees"
  | "taxes"
  | "other";

export type CostCenterCode =
  | "production"
  | "bakery"
  | "distribution"
  | "administration"
  | "marketing";

export interface RoleDefinition {
  code: RoleCode;
  name: string;
  description: string;
  modules: ModuleKey[];
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: RoleCode;
  roleLabel: string;
  password: string;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: RoleCode;
  roleLabel: string;
}

export interface ProductCategory {
  id: string;
  name: string;
}

export interface Product {
  id: string;
  code?: string;
  name: string;
  category: string;
  unit: string;
  publicPrice: number;
  storePrice: number;
  isActive: boolean;
  notes?: string;
}

export interface Unit {
  id: string;
  name: string;
  shortName: string;
}

export interface Ingredient {
  id: string;
  code: string;
  name: string;
  unitId: string;
  averageCost: number;
  currentStock: number;
  minStock: number;
  supplierId: string;
}

export interface Customer {
  id: string;
  name: string;
  channel: "store";
  city: string;
  zone: string;
  paymentTermDays: number;
}

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  city: string;
}

export interface SaleItem {
  id: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Sale {
  id: string;
  date: string;
  sellerId: string;
  paymentMethod: PaymentMethodCode;
  notes?: string;
  items: SaleItem[];
  total: number;
}

export interface DispatchItem {
  id: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface StoreDispatch {
  id: string;
  date: string;
  customerId: string;
  paymentTerm: DispatchPaymentTerm;
  status: DispatchStatus;
  dueDate: string;
  deliveredBy: string;
  notes?: string;
  items: DispatchItem[];
  total: number;
}

export interface Collection {
  id: string;
  date: string;
  customerId: string;
  dispatchId: string;
  amount: number;
  paymentMethod: PaymentMethodCode;
  notes?: string;
}

export interface ProductionRecord {
  id: string;
  date: string;
  shift: string;
  responsible: string;
  productId: string;
  quantity: number;
  waste: number;
  notes?: string;
}

export interface PurchaseItem {
  id: string;
  ingredientId: string;
  quantity: number;
  unitCost: number;
  total: number;
}

export interface Purchase {
  id: string;
  date: string;
  supplierId: string;
  notes?: string;
  items: PurchaseItem[];
  total: number;
}

export interface InventoryAdjustment {
  id: string;
  date: string;
  ingredientId: string;
  quantityDelta: number;
  reason: string;
  responsible: string;
}

export interface ExpenseCategory {
  id: string;
  code: ExpenseCategoryCode;
  name: string;
}

export interface CostCenter {
  id: string;
  code: CostCenterCode;
  name: string;
}

export interface Expense {
  id: string;
  date: string;
  categoryId: string;
  subcategory?: string;
  description: string;
  costCenterId: string;
  amount: number;
  paymentMethod: PaymentMethodCode;
}

export interface CashClosing {
  id: string;
  date: string;
  openingCash: number;
  cashSales: number;
  collections: number;
  otherIncome: number;
  expenses: number;
  payments: number;
  theoreticalCash: number;
  realCash: number;
  difference: number;
  notes?: string;
  createdBy: string;
}

export interface ReportRow {
  [key: string]: string | number;
}
