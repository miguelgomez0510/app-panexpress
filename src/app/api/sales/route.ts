import { NextRequest, NextResponse } from "next/server";

import { createAuditLog } from "@/lib/auth";
import { requireApiPermissions } from "@/lib/api-auth";
import { sales } from "@/lib/mock-data";

export async function GET() {
  const result = await requireApiPermissions(["sales.view", "sales.view_own", "sales.create"]);
  if ("error" in result) return result.error;

  return NextResponse.json({ data: sales });
}

export async function POST(request: NextRequest) {
  const result = await requireApiPermissions(["sales.create"]);
  if ("error" in result) return result.error;

  const payload = await request.json();
  await createAuditLog({
    userId: result.context.user.id,
    action: "sale.create",
    module: "sales",
    details: payload,
  });

  return NextResponse.json({ data: payload }, { status: 201 });
}
