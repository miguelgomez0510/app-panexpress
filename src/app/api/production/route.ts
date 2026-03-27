import { NextRequest, NextResponse } from "next/server";

import { createAuditLog } from "@/lib/auth";
import { requireApiPermissions } from "@/lib/api-auth";
import { productions } from "@/lib/mock-data";

export async function GET() {
  const result = await requireApiPermissions(["production.view"]);
  if ("error" in result) return result.error;

  return NextResponse.json({ data: productions });
}

export async function POST(request: NextRequest) {
  const result = await requireApiPermissions(["production.create"]);
  if ("error" in result) return result.error;

  const payload = await request.json();
  await createAuditLog({
    userId: result.context.user.id,
    action: "production.create",
    module: "production",
    details: payload,
  });

  return NextResponse.json({ data: payload }, { status: 201 });
}
