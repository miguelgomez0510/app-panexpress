import { NextRequest, NextResponse } from "next/server";

import { createAuditLog } from "@/lib/auth";
import { requireApiPermissions } from "@/lib/api-auth";
import { cashClosings } from "@/lib/mock-data";

export async function GET() {
  const result = await requireApiPermissions(["cash.view"]);
  if ("error" in result) return result.error;

  return NextResponse.json({ data: cashClosings });
}

export async function POST(request: NextRequest) {
  const result = await requireApiPermissions(["cash.close"]);
  if ("error" in result) return result.error;

  const payload = await request.json();
  await createAuditLog({
    userId: result.context.user.id,
    action: "cash.close",
    module: "cash",
    details: payload,
  });

  return NextResponse.json({ data: payload }, { status: 201 });
}
