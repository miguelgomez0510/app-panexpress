import { NextRequest, NextResponse } from "next/server";

import { resolvePostLoginRedirect } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const nextPath = request.nextUrl.searchParams.get("next") ?? "/dashboard";
  const result = await resolvePostLoginRedirect(nextPath);

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({ redirectTo: result.redirectTo });
}
