import { NextRequest, NextResponse } from "next/server";

import { createAuditLog } from "@/lib/auth";
import { requireApiPermissions } from "@/lib/api-auth";
import { ingredients, inventoryAdjustments } from "@/lib/mock-data";

export async function GET() {
  const result = await requireApiPermissions(["inventory.view"]);
  if ("error" in result) return result.error;

  return NextResponse.json({ data: { ingredients, adjustments: inventoryAdjustments } });
}

export async function POST(request: NextRequest) {
  const result = await requireApiPermissions(["inventory.adjust", "inventory.manage"]);
  if ("error" in result) return result.error;

  const payload = await request.json();
  await createAuditLog({
    userId: result.context.user.id,
    action: "inventory.adjust",
    module: "inventory",
    details: payload,
  });

  return NextResponse.json({ data: payload }, { status: 201 });
}
