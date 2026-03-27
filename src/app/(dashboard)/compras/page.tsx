import { PurchasesModule } from "@/components/modules/purchases-module";
import { requirePermissions } from "@/lib/auth";

export default async function PurchasesPage() {
  await requirePermissions(["purchases.view"]);
  return <PurchasesModule />;
}
