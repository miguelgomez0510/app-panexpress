import { DashboardView } from "@/components/modules/dashboard-view";
import { requireDashboardAccess } from "@/lib/auth";

export default async function DashboardPage() {
  await requireDashboardAccess();
  return <DashboardView />;
}
