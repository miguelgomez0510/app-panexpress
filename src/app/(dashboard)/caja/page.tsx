import { CashModule } from "@/components/modules/cash-module";
import { requirePermissions } from "@/lib/auth";

export default async function CashPage() {
  await requirePermissions(["cash.view"]);
  return <CashModule />;
}
