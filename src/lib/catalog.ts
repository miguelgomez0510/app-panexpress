import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { initialProductCatalog } from "@/lib/product-catalog.generated";
import { Product } from "@/lib/types";

type ProductRow = {
  id: string;
  code: string | null;
  name: string;
  category: string;
  unit: string;
  public_price: number;
  store_price: number;
  is_active: boolean;
  notes: string | null;
};

function mapProductRow(row: ProductRow): Product {
  return {
    id: row.id,
    code: row.code ?? undefined,
    name: row.name,
    category: row.category,
    unit: row.unit,
    publicPrice: Number(row.public_price),
    storePrice: Number(row.store_price),
    isActive: row.is_active,
    notes: row.notes ?? undefined,
  };
}

export async function listCatalogProducts(): Promise<Product[]> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("products")
    .select("id,code,name,category,unit,public_price,store_price,is_active,notes")
    .order("name", { ascending: true });

  if (error) {
    throw new Error(`Unable to list catalog products: ${error.message}`);
  }

  const rows = (data ?? []) as ProductRow[];
  if (rows.length === 0) {
    return initialProductCatalog.map((product) => ({
      id: product.id,
      code: product.code ?? undefined,
      name: product.name,
      category: product.category,
      unit: product.unit,
      publicPrice: product.publicPrice,
      storePrice: product.storePrice,
      isActive: product.isActive,
      notes: product.notes ?? undefined,
    }));
  }

  return rows.map(mapProductRow);
}
