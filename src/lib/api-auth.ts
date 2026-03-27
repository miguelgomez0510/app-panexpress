import { NextResponse } from "next/server";

import { getAuthContext } from "@/lib/auth";
import { AppRoleCode, PermissionCode, hasAnyPermission } from "@/lib/rbac";

export async function requireApiPermissions(
  requiredPermissions: PermissionCode[],
  allowedRoles?: AppRoleCode[],
) {
  const context = await getAuthContext();

  if (!context) {
    return {
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  if (!hasAnyPermission(context.permissions, requiredPermissions)) {
    return {
      error: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  }

  if (allowedRoles && !allowedRoles.includes(context.role.code)) {
    return {
      error: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  }

  return { context };
}
