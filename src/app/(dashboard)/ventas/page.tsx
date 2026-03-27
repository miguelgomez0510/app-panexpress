import { SalesModule } from "@/components/modules/sales-module";
import { requirePermissions } from "@/lib/auth";

export default async function SalesPage() {
  await requirePermissions(["sales.view", "sales.view_own", "sales.create"]);
  return <SalesModule />;
}
