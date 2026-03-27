import { DispatchesModule } from "@/components/modules/dispatches-module";
import { requirePermissions } from "@/lib/auth";

export default async function DispatchesPage() {
  await requirePermissions(["dispatch.view"]);
  return <DispatchesModule />;
}
