import { NextResponse } from "next/server";

import { requireApiPermissions } from "@/lib/api-auth";
import {
  cashClosings,
  collections,
  customers,
  dispatches,
  ingredients,
  products,
  productions,
  sales,
} from "@/lib/mock-data";
import { today } from "@/lib/format";

export async function GET() {
  const result = await requireApiPermissions(["dashboard.view"], ["ADMIN", "GERENCIA"]);
  if ("error" in result) return result.error;

  const salesToday = sales.filter((item) => item.date === today()).reduce((sum, item) => sum + item.total, 0);
  const salesMonth = sales.reduce((sum, item) => sum + item.total, 0);
  const storeSalesMonth = dispatches.reduce((sum, item) => sum + item.total, 0);
  const productionToday = productions.filter((item) => item.date === today()).reduce((sum, item) => sum + item.quantity, 0);
  const cashToday = cashClosings[0]?.realCash ?? 0;
  const receivablesPending = dispatches.reduce((sum, dispatch) => {
    const paid = collections.filter((collection) => collection.dispatchId === dispatch.id).reduce((acc, collection) => acc + collection.amount, 0);
    return sum + Math.max(dispatch.total - paid, 0);
  }, 0);

  return NextResponse.json({
    data: {
      salesToday,
      salesMonth,
      storeSalesMonth,
      productionToday,
      cashToday,
      receivablesPending,
      products,
      dispatches,
      customers,
      ingredients,
    },
  });
}
