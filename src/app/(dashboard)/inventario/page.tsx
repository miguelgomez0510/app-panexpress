import { InventoryModule } from "@/components/modules/inventory-module";
import { requirePermissions } from "@/lib/auth";

export default async function InventoryPage() {
  await requirePermissions(["inventory.view"]);
  return <InventoryModule />;
}
