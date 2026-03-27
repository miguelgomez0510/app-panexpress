import { ExpensesModule } from "@/components/modules/expenses-module";
import { requirePermissions } from "@/lib/auth";

export default async function ExpensesPage() {
  await requirePermissions(["expenses.view"]);
  return <ExpensesModule />;
}
