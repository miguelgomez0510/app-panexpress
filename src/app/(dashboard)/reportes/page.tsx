import { ReportsModule } from "@/components/modules/reports-module";
import { requirePermissions } from "@/lib/auth";

export default async function ReportsPage() {
  await requirePermissions(["reports.view"]);
  return <ReportsModule />;
}
