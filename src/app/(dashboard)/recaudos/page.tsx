import { CollectionsModule } from "@/components/modules/collections-module";
import { requirePermissions } from "@/lib/auth";

export default async function CollectionsPage() {
  await requirePermissions(["collections.view"]);
  return <CollectionsModule />;
}
