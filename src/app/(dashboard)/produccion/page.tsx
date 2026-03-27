import { ProductionModule } from "@/components/modules/production-module";
import { requirePermissions } from "@/lib/auth";

export default async function ProductionPage() {
  await requirePermissions(["production.view"]);
  return <ProductionModule />;
}
