import { NextRequest, NextResponse } from "next/server";

import { createAuditLog } from "@/lib/auth";
import { requireApiPermissions } from "@/lib/api-auth";
import { dispatches } from "@/lib/mock-data";

export async function GET() {
  const result = await requireApiPermissions(["dispatch.view"]);
  if ("error" in result) return result.error;

  return NextResponse.json({ data: dispatches });
}

export async function POST(request: NextRequest) {
  const result = await requireApiPermissions(["dispatch.create", "dispatch.deliver"]);
  if ("error" in result) return result.error;

  const payload = await request.json();
  await createAuditLog({
    userId: result.context.user.id,
    action: "dispatch.update",
    module: "dispatch",
    details: payload,
  });

  return NextResponse.json({ data: payload }, { status: 201 });
}
