import { ReceivablesModule } from "@/components/modules/receivables-module";
import { requirePermissions } from "@/lib/auth";

export default async function ReceivablesPage() {
  await requirePermissions(["receivables.view"]);
  return <ReceivablesModule />;
}
