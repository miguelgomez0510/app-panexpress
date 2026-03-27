import { NextResponse } from "next/server";

import { requireApiPermissions } from "@/lib/api-auth";
import { collections, dispatches, expenses, productions, sales } from "@/lib/mock-data";

export async function GET() {
  const result = await requireApiPermissions(["reports.view"]);
  if ("error" in result) return result.error;

  return NextResponse.json({
    data: {
      sales,
      expenses,
      dispatches,
      collections,
      productions,
    },
  });
}
